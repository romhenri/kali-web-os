"use client";

import { useState } from "react";

// Static, decorative-only sample data — no real capture happens here.
const PACKETS = [
  { no: 1, time: "0.0001", source: "10.0.0.5", destination: "10.0.0.1", protocol: "TCP", info: "54321 → 443 [SYN]" },
  { no: 2, time: "0.0043", source: "10.0.0.1", destination: "10.0.0.5", protocol: "TCP", info: "443 → 54321 [SYN, ACK]" },
  { no: 3, time: "0.0051", source: "10.0.0.5", destination: "10.0.0.1", protocol: "TLSv1.3", info: "Client Hello" },
  { no: 4, time: "0.0102", source: "10.0.0.1", destination: "10.0.0.5", protocol: "TLSv1.3", info: "Server Hello" },
  { no: 5, time: "0.0210", source: "10.0.0.5", destination: "10.0.0.1", protocol: "HTTP", info: "GET /about.txt" },
];

export function WiresharkApp() {
  const [selected, setSelected] = useState(PACKETS[0].no);
  const selectedPacket = PACKETS.find((packet) => packet.no === selected) ?? PACKETS[0];

  return (
    <div className="flex h-full flex-col bg-[#0d1117] font-mono text-xs text-cyan-50">
      <table className="w-full border-collapse text-left">
        <thead className="bg-[#1a1a2e] text-cyan-100/70">
          <tr>
            <th className="px-2 py-1">No.</th>
            <th className="px-2 py-1">Time</th>
            <th className="px-2 py-1">Source</th>
            <th className="px-2 py-1">Destination</th>
            <th className="px-2 py-1">Protocol</th>
            <th className="px-2 py-1">Info</th>
          </tr>
        </thead>
        <tbody>
          {PACKETS.map((packet) => (
            <tr
              key={packet.no}
              onClick={() => setSelected(packet.no)}
              className={`cursor-pointer ${
                packet.no === selected ? "bg-cyan-400/20" : "hover:bg-white/5"
              }`}
            >
              <td className="px-2 py-0.5">{packet.no}</td>
              <td className="px-2 py-0.5">{packet.time}</td>
              <td className="px-2 py-0.5">{packet.source}</td>
              <td className="px-2 py-0.5">{packet.destination}</td>
              <td className="px-2 py-0.5">{packet.protocol}</td>
              <td className="px-2 py-0.5">{packet.info}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-auto border-t border-white/10 p-2 text-cyan-100/70">
        Frame {selectedPacket.no}: {selectedPacket.protocol} — {selectedPacket.info}
        <br />
        (Static sample data — no real capture.)
      </div>
    </div>
  );
}
