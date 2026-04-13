const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs/promises');

const ROOT_DIR = __dirname;
const DEFAULT_PORT = Number(process.env.PORT || 8123);
const DEFAULT_DATA_FILE = path.join(ROOT_DIR, 'data', 'design-records.json');

/**
 * 功能：根据扩展名返回静态文件响应的 MIME 类型。
 * 参数：filePath string，目标文件绝对路径。
 * 返回：string，HTTP Content-Type。
 */
function getMimeType(filePath) {
  if (filePath.endsWith('.html')) return 'text/html; charset=utf-8';
  if (filePath.endsWith('.js')) return 'application/javascript; charset=utf-8';
  if (filePath.endsWith('.css')) return 'text/css; charset=utf-8';
  if (filePath.endsWith('.json')) return 'application/json; charset=utf-8';
  if (filePath.endsWith('.png')) return 'image/png';
  if (filePath.endsWith('.jpg') || filePath.endsWith('.jpeg')) return 'image/jpeg';
  if (filePath.endsWith('.svg')) return 'image/svg+xml';
  return 'text/plain; charset=utf-8';
}

/**
 * 功能：确保 JSON 数据文件所在目录和初始文件存在。
 * 参数：dataFile string，数据文件绝对路径。
 * 返回：Promise<void>，初始化完成后 resolve。
 */
async function ensureDataFile(dataFile) {
  await fs.mkdir(path.dirname(dataFile), { recursive: true });

  try {
    await fs.access(dataFile);
  } catch (error) {
    await fs.writeFile(dataFile, JSON.stringify({ designs: [] }, null, 2), 'utf8');
  }
}

/**
 * 功能：从 JSON 文件中读取设计记录数据库。
 * 参数：dataFile string，数据文件绝对路径。
 * 返回：Promise<object>，数据库对象。
 */
async function readDatabase(dataFile) {
  await ensureDataFile(dataFile);
  const raw = await fs.readFile(dataFile, 'utf8');

  try {
    const parsed = JSON.parse(raw);
    return {
      designs: Array.isArray(parsed?.designs) ? parsed.designs : []
    };
  } catch (error) {
    return { designs: [] };
  }
}

/**
 * 功能：以原子方式写回设计记录数据库，降低写入中断风险。
 * 参数：dataFile string，数据文件绝对路径；database object，待写入数据库对象。
 * 返回：Promise<void>，写入成功后 resolve。
 */
async function writeDatabase(dataFile, database) {
  await ensureDataFile(dataFile);
  const tempFile = `${dataFile}.tmp`;
  const payload = JSON.stringify({
    designs: Array.isArray(database?.designs) ? database.designs : []
  }, null, 2);

  await fs.writeFile(tempFile, payload, 'utf8');
  await fs.rename(tempFile, dataFile);
}

/**
 * 功能：按更新时间倒序排序设计记录。
 * 参数：designs Array，设计记录数组。
 * 返回：Array，排序后的新数组。
 */
function sortDesigns(designs) {
  return (Array.isArray(designs) ? designs : [])
    .slice()
    .sort((left, right) => new Date(right?.updatedAt || 0).getTime() - new Date(left?.updatedAt || 0).getTime());
}

/**
 * 功能：校验并规范化前端提交的设计记录主体。
 * 参数：record object，前端上传的设计记录。
 * 返回：object，规范化后的设计记录。
 */
function normalizeIncomingRecord(record) {
  const updatedAt = record?.updatedAt || new Date().toISOString();
  const safeBeads = Array.isArray(record?.beads) ? record.beads : [];

  return {
    id: record?.id || `design-${Date.now()}`,
    userId: Number.isInteger(record?.userId) ? record.userId : 0,
    route: record?.route === '/sandbox' ? '/sandbox' : '/',
    routeLabel: typeof record?.routeLabel === 'string' ? record.routeLabel : '',
    designName: typeof record?.designName === 'string' && record.designName.trim() ? record.designName.trim() : '未命名设计',
    beadCount: Number.isInteger(record?.beadCount) ? record.beadCount : safeBeads.length,
    beadNames: Array.isArray(record?.beadNames) ? record.beadNames : [],
    beadNameSummary: typeof record?.beadNameSummary === 'string' ? record.beadNameSummary : '',
    coverImage: typeof record?.coverImage === 'string' ? record.coverImage : '',
    isPublic: record?.isPublic === true,
    purchaseCount: Number.isInteger(record?.purchaseCount) ? record.purchaseCount : 0,
    updatedAt,
    beads: safeBeads
  };
}

/**
 * 功能：读取 HTTP 请求体并解析为 JSON 对象。
 * 参数：req IncomingMessage，当前请求对象。
 * 返回：Promise<any>，解析后的 JSON 数据。
 */
function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

/**
 * 功能：统一返回 JSON 响应。
 * 参数：res ServerResponse，响应对象；statusCode number，状态码；payload object，返回数据。
 * 返回：void，仅写入响应。
 */
function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

/**
 * 功能：处理设计记录相关 API，包括查询、保存与删除。
 * 参数：req IncomingMessage；res ServerResponse；url URL；dataFile string。
 * 返回：Promise<boolean>，是否已命中并处理 API。
 */
async function handleApiRequest(req, res, url, dataFile) {
  if (!url.pathname.startsWith('/api/designs')) {
    return false;
  }

  const database = await readDatabase(dataFile);
  const sortedDesigns = sortDesigns(database.designs);

  if (req.method === 'GET' && url.pathname === '/api/designs') {
    sendJson(res, 200, { designs: sortedDesigns });
    return true;
  }

  if (req.method === 'GET' && url.pathname === '/api/designs/latest') {
    const route = url.searchParams.get('route') || '';
    const design = route
      ? sortedDesigns.find((item) => item.route === route) || null
      : sortedDesigns[0] || null;
    sendJson(res, 200, { design });
    return true;
  }

  if (req.method === 'GET' && url.pathname === '/api/designs/public') {
    const publicDesigns = sortedDesigns.filter(d => d.isPublic);
    sendJson(res, 200, { designs: publicDesigns });
    return true;
  }

  if (req.method === 'POST' && /^\/api\/designs\/[^/]+\/toggle-public$/.test(url.pathname)) {
    const recordId = url.pathname.split('/')[3];
    const index = database.designs.findIndex(d => d.id === recordId);
    if (index !== -1) {
      database.designs[index].isPublic = !database.designs[index].isPublic;
      database.designs[index].updatedAt = new Date().toISOString();
      await writeDatabase(dataFile, { designs: database.designs });
      sendJson(res, 200, { ok: true, design: database.designs[index] });
    } else {
      sendJson(res, 404, { message: '设计不存在' });
    }
    return true;
  }

  if (req.method === 'GET' && /^\/api\/designs\/[^/]+$/.test(url.pathname) && !url.pathname.endsWith('/toggle-public')) {
    const recordId = url.pathname.split('/').pop();
    const design = database.designs.find(d => d.id === recordId) || null;
    if (design) {
      sendJson(res, 200, { design });
    } else {
      sendJson(res, 404, { message: '设计不存在' });
    }
    return true;
  }

  if (req.method === 'POST' && url.pathname === '/api/designs/save') {
    const body = await readJsonBody(req);
    const nextRecord = normalizeIncomingRecord(body);
    const remained = database.designs.filter((item) => item.id !== nextRecord.id);
    const nextDesigns = sortDesigns([nextRecord, ...remained]);
    await writeDatabase(dataFile, { designs: nextDesigns });
    sendJson(res, 200, {
      ok: true,
      design: nextRecord,
      total: nextDesigns.length
    });
    return true;
  }

  if (req.method === 'DELETE' && /^\/api\/designs\/[^/]+$/.test(url.pathname)) {
    const recordId = decodeURIComponent(url.pathname.split('/').pop() || '');
    const nextDesigns = database.designs.filter((item) => item.id !== recordId);
    await writeDatabase(dataFile, { designs: nextDesigns });
    sendJson(res, 200, {
      ok: true,
      deletedId: recordId
    });
    return true;
  }

  sendJson(res, 404, { message: '接口不存在' });
  return true;
}

/**
 * 功能：安全拼接静态资源路径，防止越界访问。
 * 参数：rootDir string，静态根目录；requestPath string，请求路径。
 * 返回：string|null，合法绝对路径或 null。
 */
function resolveStaticPath(rootDir, requestPath) {
  const normalizedPath = requestPath === '/' ? '/index.html' : requestPath;
  const relativePath = path.normalize(decodeURIComponent(normalizedPath).replace(/^\/+/, ''));
  const absolutePath = path.join(rootDir, relativePath);
  if (!absolutePath.startsWith(rootDir)) {
    return null;
  }
  return absolutePath;
}

/**
 * 功能：创建同时承载静态页面与保存 API 的应用服务。
 * 参数：options object，包含 rootDir 与 dataFile。
 * 返回：http.Server，Node HTTP 服务实例。
 */
function createAppServer(options = {}) {
  const rootDir = path.resolve(options.rootDir || ROOT_DIR);
  const dataFile = path.resolve(options.dataFile || DEFAULT_DATA_FILE);

  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', 'http://127.0.0.1');

      if (await handleApiRequest(req, res, url, dataFile)) {
        return;
      }

      const filePath = resolveStaticPath(rootDir, url.pathname);
      if (!filePath) {
        sendJson(res, 403, { message: '非法访问路径' });
        return;
      }

      const fileContent = await fs.readFile(filePath);
      res.writeHead(200, {
        'Content-Type': getMimeType(filePath)
      });
      res.end(fileContent);
    } catch (error) {
      if (error?.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      sendJson(res, 500, {
        message: '服务内部错误',
        detail: error?.message || 'unknown error'
      });
    }
  });
}

/**
 * 功能：在命令行模式下启动本地开发服务。
 * 参数：port number，监听端口。
 * 返回：Promise<http.Server>，已启动的服务实例。
 */
function startServer(port = DEFAULT_PORT) {
  const server = createAppServer();
  return new Promise((resolve) => {
    server.listen(port, '127.0.0.1', () => {
      resolve(server);
    });
  });
}

if (require.main === module) {
  startServer().then(() => {
    process.stdout.write(`Zen Jewelry Studio server running at http://127.0.0.1:${DEFAULT_PORT}\n`);
  });
}

module.exports = {
  DEFAULT_DATA_FILE,
  createAppServer,
  startServer,
  readDatabase,
  writeDatabase,
  normalizeIncomingRecord
};
