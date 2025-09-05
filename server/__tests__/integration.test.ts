import request from 'supertest';
process.env.NODE_ENV = 'test';
import { server } from '../src/index';
import { toolManifest } from '@shared/tool-manifest';

describe('MCP server integration', () => {
  beforeAll(done => {
    server.listen(0, done);
  });

  afterAll(done => {
    server.close(done);
  });

  it('lists all available methods', async () => {
    const res = await request(server).get('/v1/tools');
    expect(res.status).toBe(200);
    const names = res.body.tools.map((t: any) => t.name).sort();
    const expected = Object.keys(toolManifest).sort();
    expect(names).toEqual(expected);
  });
});
