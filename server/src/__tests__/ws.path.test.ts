import WebSocket from 'ws';
import { AddressInfo } from 'net';
import { server, wss } from '../index';
import { logger } from '../log';

describe('WebSocket path validation', () => {
    let port: number;

    beforeAll((done) => {
        server.listen(0, () => {
            port = (server.address() as AddressInfo).port;
            done();
        });
    });

    afterAll((done) => {
        wss.close();
        server.close(done);
    });

    it('accepts connections on /v1/connect/plugin', (done) => {
        const ws = new WebSocket(`ws://localhost:${port}/v1/connect/plugin?user_id=test&secret=test`);

        ws.on('open', () => {
            ws.close();
        });

        ws.on('close', (code) => {
            try {
                expect(code).not.toBe(1008);
                done();
            } catch (err) {
                done(err);
            }
        });
    });

    it('rejects connections on other paths', (done) => {
        const warnSpy = jest.spyOn(logger, 'warn');

        const ws = new WebSocket(`ws://localhost:${port}/wrong/path?user_id=test&secret=test`);

        ws.on('close', (code, reason) => {
            try {
                expect(code).toBe(1008);
                expect(reason.toString()).toBe('Invalid path');
                expect(warnSpy).toHaveBeenCalledWith('WS connection rejected: invalid path /wrong/path');
                done();
            } catch (err) {
                done(err);
            } finally {
                warnSpy.mockRestore();
            }
        });
    });
});
