import { request } from '../mock/api.js';
export { processadorGlobal } from '../mock/processor.js';

export const get = (path) => request('GET', path);
export const post = (path, body) => request('POST', path, body);
export const put = (path, body) => request('PUT', path, body);
export const del = (path) => request('DELETE', path);
