const BANNER = String.raw`
       .~~.   .~~.
      '. \ ' ' / .'    [ John the Ripper (decorative) ]
       .~ .~~~..~.      this window is a static, non-functional prop
      : .~.'~'.~. :     no real password cracking runs here
     ~ (   ) (   ) ~
    ( : '~'.~.'~' : )
     ~ .~ (   ) ~. ~
      (  : '~' :  )
       '~ .~~~. ~'
           '~'
`;

export function JohnApp() {
  return (
    <div className="h-full overflow-y-auto bg-[#0d1117] p-3 font-mono text-xs text-green-300">
      <pre className="whitespace-pre-wrap">{BANNER}</pre>
      <p className="mt-2 text-green-300/70">
        john&gt; <span className="animate-pulse">▌</span>
      </p>
    </div>
  );
}
