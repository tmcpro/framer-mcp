import request from 'supertest';
process.env.NODE_ENV = 'test';

jest.mock('../src/ws.hub', () => ({
  getPluginSecret: jest.fn(),
  isPluginConnected: jest.fn(),
  sendToPlugin: jest.fn(),
}));

const { app } = require('../src/index');
const wsHub = require('../src/ws.hub');

describe('/v1/invoke', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('requires auth parameters', async () => {
    const res = await request(app).post('/v1/invoke').send({});
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('rejects when plugin offline', async () => {
    wsHub.isPluginConnected.mockReturnValue(false);
    const res = await request(app).post('/v1/invoke?id=123&secret=s').send({});
    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('OFFLINE');
  });

  it('rejects invalid secret', async () => {
    wsHub.isPluginConnected.mockReturnValue(true);
    wsHub.getPluginSecret.mockReturnValue('good');
    const res = await request(app).post('/v1/invoke?id=123&secret=bad').send({});
    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });

  it('invokes plugin and returns result', async () => {
    wsHub.isPluginConnected.mockReturnValue(true);
    wsHub.getPluginSecret.mockReturnValue('s3cr3t');
    wsHub.sendToPlugin.mockResolvedValue({ id: '1', ok: true, result: { echoed: true } });

    const res = await request(app)
      .post('/v1/invoke?id=123&secret=s3cr3t')
      .send({ tool: 'selection.get', params: {} });

    expect(wsHub.sendToPlugin).toHaveBeenCalled();
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, result: { echoed: true } });
  });

  it('invokes ui.showUI and returns result', async () => {
    wsHub.isPluginConnected.mockReturnValue(true);
    wsHub.getPluginSecret.mockReturnValue('s3cr3t');
    wsHub.sendToPlugin.mockResolvedValue({ id: '1', ok: true, result: { ok: true } });

    const res = await request(app)
      .post('/v1/invoke?id=123&secret=s3cr3t')
      .send({ tool: 'ui.showUI', params: { width: 100 } });

    expect(wsHub.sendToPlugin).toHaveBeenCalledWith(
      '123',
      expect.objectContaining({ tool: 'ui.showUI', params: { width: 100 } })
    );
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, result: { ok: true } });
  });

  it('returns 501 for NOT_IMPLEMENTED errors from plugin', async () => {
    wsHub.isPluginConnected.mockReturnValue(true);
    wsHub.getPluginSecret.mockReturnValue('s3cr3t');
    wsHub.sendToPlugin.mockResolvedValue({ id: '1', ok: false, error: { code: 'NOT_IMPLEMENTED', message: 'not implemented' } });

    const res = await request(app)
      .post('/v1/invoke?id=123&secret=s3cr3t')
      .send({ tool: 'selection.get', params: {} });

    expect(res.status).toBe(501);
    expect(res.body).toEqual({ ok: false, error: { code: 'NOT_IMPLEMENTED', message: 'not implemented' } });
  });
});

