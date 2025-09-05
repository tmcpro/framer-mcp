import request from 'supertest';
process.env.NODE_ENV = 'test';
import { app } from '../src/index';
import { toolManifest } from '@shared/tool-manifest';

describe('basic API routes', () => {
  it('GET /healthz responds with ok', async () => {
    const res = await request(app).get('/healthz');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('POST /v1/session/init returns hashed user id', async () => {
    const res = await request(app)
      .post('/v1/session/init')
      .send({ rawUserId: 'user123' });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.result.userId).toHaveLength(64);
  });

  it('POST /v1/session/init requires rawUserId', async () => {
    const res = await request(app).post('/v1/session/init').send({});
    expect(res.status).toBe(400);
    expect(res.body.ok).toBe(false);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('GET /v1/tools returns tool manifest', async () => {
    const res = await request(app).get('/v1/tools');
    expect(res.status).toBe(200);
    expect(res.body.version).toBeDefined();
    const expectedTools = Object.keys(toolManifest);
    expect(res.body.tools.map((t: any) => t.name)).toEqual(expectedTools);
    for (const tool of res.body.tools) {
      expect(tool).toHaveProperty('description');
      expect(tool).toHaveProperty('paramsSchema');
      expect(tool).toHaveProperty('resultSchema');
      expect(tool).toHaveProperty('examples');
      expect(Array.isArray(tool.examples)).toBe(true);
      expect(tool.examples.length).toBeGreaterThan(0);
      expect(tool).toHaveProperty('errors');
      expect(Array.isArray(tool.errors)).toBe(true);
      expect(tool.errors.length).toBeGreaterThan(0);
      for (const err of tool.errors) {
        expect(err).toHaveProperty('code');
      }
    }
  });
});
