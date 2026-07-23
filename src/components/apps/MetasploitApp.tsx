const BANNER = String.raw`
       =[ metasploit console (decorative) ]
+ -- --=[ this window is a static, non-functional prop
+ -- --=[ no real exploitation runs here
`;

export function MetasploitApp() {
  return (
    <div className="h-full overflow-y-auto bg-[#0d1117] p-3 font-mono text-xs text-green-300">
      <pre className="whitespace-pre-wrap">{BANNER}</pre>
      <p className="mt-2 text-green-300/70">msf6 &gt; <span className="animate-pulse">▌</span></p>
    </div>
  );
}
