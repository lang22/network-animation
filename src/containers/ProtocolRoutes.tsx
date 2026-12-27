import React from 'react';
import { Provider } from 'react-redux';
import { Route, Routes, Navigate } from 'react-router-dom';
import { store } from '@/store';
import Simulation from '@/containers/Simulation';
import ProtocolDetail from '@/containers/ProtocolDetail';
import CongestionVisualizer from '@/components/CongestionControl/CongestionVisualizer';
import HttpVisualizer from '@/components/Http/HttpVisualizer';
import DnsVisualizer from '@/components/Dns/DnsVisualizer';
import DhcpVisualizer from '@/components/Dhcp/DhcpVisualizer';
import ArpVisualizer from '@/components/Arp/ArpVisualizer';
import VisitVisualizer from '@/components/Visit/VisitVisualizer';
import '@/assets/styles/visit.css';

const ProtocolRoutes = () => (
  <Provider store={store}>
    <Routes>
      <Route path="visit" element={<VisitVisualizer />} />
      <Route path="tcp" element={<Simulation />} />
      <Route path="congestion" element={<CongestionVisualizer />} />
      <Route path="http" element={<HttpVisualizer />} />
      <Route path="dns" element={<DnsVisualizer />} />
      <Route path="dhcp" element={<DhcpVisualizer />} />
      <Route path="arp" element={<ArpVisualizer />} />
      <Route path=":id" element={<ProtocolDetail />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </Provider>
);

export default ProtocolRoutes;
