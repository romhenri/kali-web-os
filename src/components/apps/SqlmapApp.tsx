const BANNER = String.raw`
        ___
       __H__
 ___ ___[.]_____ ___ ___   [ sqlmap (decorative) ]
|_ -| . [.]     | .'| . |   this window is a static, non-functional prop
|___|_  [.]_|_|_|__,|  _|   no real injection runs here
      |_|V...       |_|
`;

export function SqlmapApp() {
  return (
    <div className="h-full overflow-y-auto bg-[#0d1117] p-3 font-mono text-xs text-green-300">
      <pre className="whitespace-pre-wrap">{BANNER}</pre>
      <p className="mt-2 text-green-300/70">
        sqlmap&gt; <span className="animate-pulse">▌</span>
      </p>
    </div>
  );
}
