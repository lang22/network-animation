import { TcpService } from '../tcpService';
import { TcpConnectionState, TcpFlags } from '@/types/networkTypes';

describe('TcpService', () => {
  describe('createConnection', () => {
    it('should create a new TCP connection with correct properties', () => {
      const connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );

      expect(connection.sourceIp).toBe('192.168.1.10');
      expect(connection.destinationIp).toBe('192.168.1.20');
      expect(connection.sourcePort).toBe(54321);
      expect(connection.destinationPort).toBe(80);
      expect(connection.state).toBe(TcpConnectionState.CLOSED);
      expect(connection.windowSize).toBe(65535);
      expect(connection.id).toMatch(/^conn_/);
    });

    it('should generate unique connection IDs', () => {
      const conn1 = TcpService.createConnection('192.168.1.10', '192.168.1.20', 54321, 80);
      const conn2 = TcpService.createConnection('192.168.1.10', '192.168.1.20', 54321, 80);

      expect(conn1.id).not.toBe(conn2.id);
    });
  });

  describe('initiateHandshake', () => {
    it('should create SYN packet for handshake initiation', () => {
      const connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );

      const [updatedConn, packets] = TcpService.initiateHandshake(connection);

      expect(packets).toHaveLength(1);
      expect(packets[0].payload).toBe('SYN');
      expect(packets[0].tcpHeader?.flags).toBe(TcpFlags.SYN);
      expect(packets[0].tcpHeader?.sourcePort).toBe(54321);
      expect(packets[0].tcpHeader?.destinationPort).toBe(80);
      expect(packets[0].direction).toBe('request');
      expect(updatedConn.state).toBe(TcpConnectionState.SYN_SENT);
    });
  });

  describe('handleSynAndSendSynAck', () => {
    it('should create SYN-ACK packet in response to SYN', () => {
      const connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );

      const [, synPackets] = TcpService.initiateHandshake(connection);
      const [updatedConn, synAckPacket] = TcpService.handleSynAndSendSynAck(connection, synPackets[0]);

      expect(updatedConn.state).toBe(TcpConnectionState.SYN_RECEIVED);
      expect(synAckPacket.payload).toBe('SYN-ACK');
      expect(synAckPacket.tcpHeader?.flags).toBe(TcpFlags.SYN | TcpFlags.ACK);
      expect(synAckPacket.direction).toBe('response');
    });

    it('should update acknowledgment number correctly', () => {
      const connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );

      const [, synPackets] = TcpService.initiateHandshake(connection);
      const synPacket = synPackets[0];
      const [updatedConn] = TcpService.handleSynAndSendSynAck(connection, synPacket);

      expect(updatedConn.localAckNum).toBe(synPacket.tcpHeader!.sequenceNumber + 1);
    });
  });

  describe('handleSynAckAndSendAck', () => {
    it('should create ACK packet and establish connection', () => {
      const connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );

      const [, synPackets] = TcpService.initiateHandshake(connection);
      const [, synAckPacket] = TcpService.handleSynAndSendSynAck(connection, synPackets[0]);
      const [finalConn, ackPacket] = TcpService.handleSynAckAndSendAck(connection, synAckPacket);

      expect(finalConn.state).toBe(TcpConnectionState.ESTABLISHED);
      expect(ackPacket.payload).toBe('ACK');
      expect(ackPacket.tcpHeader?.flags).toBe(TcpFlags.ACK);
    });
  });

  describe('sendData', () => {
    it('should throw error when connection is not established', () => {
      const connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );

      expect(() => TcpService.sendData(connection, 'test data')).toThrow('Connection is not established');
    });

    it('should create data packet when connection is established', () => {
      let connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );
      connection = { ...connection, state: TcpConnectionState.ESTABLISHED };

      const [updatedConn, dataPacket] = TcpService.sendData(connection, 'test data');

      expect(dataPacket.payload).toBe('test data');
      expect(dataPacket.tcpHeader?.flags).toBe(TcpFlags.ACK);
      expect(updatedConn.localSeqNum).toBe(connection.localSeqNum + 9); // 'test data' length
    });
  });

  describe('initiateClose', () => {
    it('should throw error when connection is not established', () => {
      const connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );

      expect(() => TcpService.initiateClose(connection)).toThrow('Connection is not established');
    });

    it('should create FIN packet and update state to FIN_WAIT_1', () => {
      let connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );
      connection = { ...connection, state: TcpConnectionState.ESTABLISHED };

      const [updatedConn, finPacket] = TcpService.initiateClose(connection);

      expect(updatedConn.state).toBe(TcpConnectionState.FIN_WAIT_1);
      expect(finPacket.payload).toBe('FIN');
      expect(finPacket.tcpHeader?.flags).toBe(TcpFlags.FIN | TcpFlags.ACK);
    });
  });

  describe('handleFinAndSendAck', () => {
    it('should create ACK packet and update state to CLOSE_WAIT', () => {
      const connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );

      const finPacket = {
        id: 'test_fin',
        source: '192.168.1.10:54321',
        destination: '192.168.1.20:80',
        payload: 'FIN',
        timestamp: Date.now(),
        tcpHeader: {
          sourcePort: 54321,
          destinationPort: 80,
          sequenceNumber: 1000,
          acknowledgmentNumber: 0,
          headerLength: 5,
          flags: TcpFlags.FIN | TcpFlags.ACK,
          windowSize: 65535,
          checksum: 0,
          urgentPointer: 0,
        },
        layer: 'transport' as const,
        direction: 'request' as const,
      };

      const [updatedConn, ackPacket] = TcpService.handleFinAndSendAck(connection, finPacket);

      expect(updatedConn.state).toBe(TcpConnectionState.CLOSE_WAIT);
      expect(ackPacket.payload).toBe('ACK');
      expect(ackPacket.tcpHeader?.flags).toBe(TcpFlags.ACK);
    });
  });

  // 服务器主动关闭连接场景测试
  describe('serverInitiateClose', () => {
    it('should throw error when connection is not established', () => {
      const connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );

      expect(() => TcpService.serverInitiateClose(connection)).toThrow('Connection is not established');
    });

    it('should create FIN packet from server and update state to FIN_WAIT_1', () => {
      let connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );
      connection = { ...connection, state: TcpConnectionState.ESTABLISHED };

      const [updatedConn, finPacket] = TcpService.serverInitiateClose(connection);

      expect(updatedConn.state).toBe(TcpConnectionState.FIN_WAIT_1);
      expect(finPacket.payload).toBe('FIN');
      expect(finPacket.tcpHeader?.flags).toBe(TcpFlags.FIN | TcpFlags.ACK);
      expect(finPacket.direction).toBe('response');
      expect(finPacket.source).toBe('192.168.1.20:80');
      expect(finPacket.destination).toBe('192.168.1.10:54321');
    });
  });

  describe('clientHandleServerFinAndSendAck', () => {
    it('should create ACK packet and update state to CLOSE_WAIT', () => {
      const connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );

      const serverFinPacket = {
        id: 'server_fin',
        source: '192.168.1.20:80',
        destination: '192.168.1.10:54321',
        payload: 'FIN',
        timestamp: Date.now(),
        tcpHeader: {
          sourcePort: 80,
          destinationPort: 54321,
          sequenceNumber: 2000,
          acknowledgmentNumber: 100,
          headerLength: 5,
          flags: TcpFlags.FIN | TcpFlags.ACK,
          windowSize: 65535,
          checksum: 0,
          urgentPointer: 0,
        },
        layer: 'transport' as const,
        direction: 'response' as const,
      };

      const [updatedConn, ackPacket] = TcpService.clientHandleServerFinAndSendAck(connection, serverFinPacket);

      expect(updatedConn.state).toBe(TcpConnectionState.CLOSE_WAIT);
      expect(ackPacket.payload).toBe('ACK');
      expect(ackPacket.direction).toBe('request');
      expect(ackPacket.tcpHeader?.acknowledgmentNumber).toBe(2001);
    });
  });

  describe('clientSendFinalFin', () => {
    it('should create FIN packet from client', () => {
      let connection = TcpService.createConnection(
        '192.168.1.10',
        '192.168.1.20',
        54321,
        80
      );
      connection = { ...connection, state: TcpConnectionState.CLOSE_WAIT };

      const [updatedConn, finPacket] = TcpService.clientSendFinalFin(connection);

      expect(updatedConn.state).toBe(TcpConnectionState.LAST_ACK);
      expect(finPacket.payload).toBe('FIN');
      expect(finPacket.tcpHeader?.flags).toBe(TcpFlags.FIN | TcpFlags.ACK);
      expect(finPacket.direction).toBe('request');
    });
  });

  describe('serverSendFinalAck', () => {
    it('acks the client FIN and moves the server to TIME_WAIT', () => {
      const connection = {
        ...TcpService.createConnection('192.168.1.10', '192.168.1.20', 54321, 80),
        state: TcpConnectionState.LAST_ACK,
        localSeqNum: 300,
        remoteSeqNum: 400,
      };
      const clientFin = {
        id: 'pkt_client_fin',
        source: '192.168.1.10:54321',
        destination: '192.168.1.20:80',
        payload: 'FIN',
        timestamp: Date.now(),
        tcpHeader: {
          sourcePort: 54321,
          destinationPort: 80,
          sequenceNumber: 400,
          acknowledgmentNumber: 300,
          headerLength: 5,
          flags: TcpFlags.FIN | TcpFlags.ACK,
          windowSize: 65535,
          checksum: 0,
          urgentPointer: 0,
        },
        layer: 'transport' as const,
        direction: 'request' as const,
      };

      const [updatedConn, ackPacket] = TcpService.serverSendFinalAck(connection, clientFin);

      expect(updatedConn.state).toBe(TcpConnectionState.TIME_WAIT);
      expect(updatedConn.localAckNum).toBe(401);
      expect(ackPacket.payload).toBe('ACK');
      expect(ackPacket.direction).toBe('response');
      expect(ackPacket.source).toBe('192.168.1.20:80');
      expect(ackPacket.tcpHeader?.acknowledgmentNumber).toBe(401);
    });
  });

  describe('半关闭', () => {
    const base = () => ({
      ...TcpService.createConnection('192.168.1.10', '192.168.1.20', 54321, 80),
      state: TcpConnectionState.CLOSE_WAIT,
      localSeqNum: 300,
      remoteSeqNum: 400,
    });

    it('serverSendData 从服务器发数据，并推进服务器序号', () => {
      const [updatedConn, dataPacket] = TcpService.serverSendData(base(), 'bye');

      expect(dataPacket.direction).toBe('response');
      expect(dataPacket.source).toBe('192.168.1.20:80');
      expect(dataPacket.payload).toBe('bye');
      expect(dataPacket.tcpHeader?.flags).toBe(TcpFlags.PSH | TcpFlags.ACK);
      expect(updatedConn.remoteSeqNum).toBe(403);
      expect(updatedConn.state).toBe(TcpConnectionState.CLOSE_WAIT);
    });

    it('clientAckServerData 由客户端确认服务器数据', () => {
      const connection = base();
      const [withData, dataPacket] = TcpService.serverSendData(connection, 'bye');
      const [updatedConn, ackPacket] = TcpService.clientAckServerData(withData, dataPacket);

      expect(ackPacket.direction).toBe('request');
      expect(ackPacket.source).toBe('192.168.1.10:54321');
      expect(ackPacket.tcpHeader?.acknowledgmentNumber).toBe(403);
      expect(updatedConn.localAckNum).toBe(403);
    });

    it('serverSendHalfCloseFin 从服务器发 FIN，进入 LAST_ACK', () => {
      const [updatedConn, finPacket] = TcpService.serverSendHalfCloseFin(base());

      expect(finPacket.direction).toBe('response');
      expect(finPacket.payload).toBe('FIN');
      expect(finPacket.tcpHeader?.flags).toBe(TcpFlags.FIN | TcpFlags.ACK);
      expect(updatedConn.state).toBe(TcpConnectionState.LAST_ACK);
      expect(updatedConn.remoteSeqNum).toBe(401);
    });

    it('clientFinishHalfClose 确认服务器 FIN，进入 TIME_WAIT', () => {
      const connection = { ...base(), state: TcpConnectionState.LAST_ACK };
      const serverFin = {
        id: 'pkt_server_fin',
        source: '192.168.1.20:80',
        destination: '192.168.1.10:54321',
        payload: 'FIN',
        timestamp: Date.now(),
        tcpHeader: {
          sourcePort: 80,
          destinationPort: 54321,
          sequenceNumber: 400,
          acknowledgmentNumber: 300,
          headerLength: 5,
          flags: TcpFlags.FIN | TcpFlags.ACK,
          windowSize: 65535,
          checksum: 0,
          urgentPointer: 0,
        },
        layer: 'transport' as const,
        direction: 'response' as const,
      };

      const [updatedConn, ackPacket] = TcpService.clientFinishHalfClose(connection, serverFin);

      expect(updatedConn.state).toBe(TcpConnectionState.TIME_WAIT);
      expect(ackPacket.direction).toBe('request');
      expect(ackPacket.tcpHeader?.acknowledgmentNumber).toBe(401);
    });
  });

  describe('同时关闭', () => {
    const established = () => ({
      ...TcpService.createConnection('192.168.1.10', '192.168.1.20', 54321, 80),
      state: TcpConnectionState.ESTABLISHED,
      localSeqNum: 300,
      remoteSeqNum: 400,
    });

    it('serverSendFin 从服务器发 FIN 并进入 FIN_WAIT_1', () => {
      const [updatedConn, finPacket] = TcpService.serverSendFin(established());

      expect(finPacket.direction).toBe('response');
      expect(finPacket.tcpHeader?.flags).toBe(TcpFlags.FIN | TcpFlags.ACK);
      expect(finPacket.tcpHeader?.sequenceNumber).toBe(400);
      expect(updatedConn.state).toBe(TcpConnectionState.FIN_WAIT_1);
      expect(updatedConn.remoteSeqNum).toBe(401);
    });

    it('clientAckServerFin 让客户端进入 CLOSING', () => {
      const [afterServerFin] = TcpService.serverSendFin(established());
      const serverFin = {
        id: 'pkt_server_sim_fin',
        source: '192.168.1.20:80',
        destination: '192.168.1.10:54321',
        payload: 'FIN',
        timestamp: Date.now(),
        tcpHeader: {
          sourcePort: 80,
          destinationPort: 54321,
          sequenceNumber: 400,
          acknowledgmentNumber: 300,
          headerLength: 5,
          flags: TcpFlags.FIN | TcpFlags.ACK,
          windowSize: 65535,
          checksum: 0,
          urgentPointer: 0,
        },
        layer: 'transport' as const,
        direction: 'response' as const,
      };

      const [updatedConn, ackPacket] = TcpService.clientAckServerFin(afterServerFin, serverFin);

      expect(updatedConn.state).toBe(TcpConnectionState.CLOSING);
      expect(ackPacket.direction).toBe('request');
      expect(ackPacket.tcpHeader?.acknowledgmentNumber).toBe(401);
    });

    it('serverAckClientFin 让服务器进入 CLOSING', () => {
      const [afterClientFin, clientFin] = TcpService.initiateClose(established());
      const [updatedConn, ackPacket] = TcpService.serverAckClientFin(afterClientFin, clientFin);

      expect(updatedConn.state).toBe(TcpConnectionState.CLOSING);
      expect(ackPacket.direction).toBe('response');
      expect(ackPacket.source).toBe('192.168.1.20:80');
      expect(ackPacket.tcpHeader?.acknowledgmentNumber).toBe(301);
    });
  });
});