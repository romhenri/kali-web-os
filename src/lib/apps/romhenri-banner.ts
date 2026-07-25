/**
 * The romhenri.txt ASCII-art banner (project root's romhenri.txt), embedded
 * here so the Terminal's `cat romhenri.txt` command has something to print
 * — there's no virtual filesystem, just this fixed string, same as every
 * other Terminal command in terminal-commands.ts.
 */
const ROMHENRI_BANNER = `    ____    //|                     __     
   / __ \\ _|/||  ____ ___   __  __ / /____ 
  / /_/ // __ \\ / __ \`__ \\ / / / // // __ \\
 / _, _// /_/ // / / / / // /_/ // // /_/ /
/_/ |_| \\____//_/ /_/ /_/ \\__,_//_/ \\____/ 
                                        
    __  __                    _            
   / / / /___   ____   _____ (_)           
  / /_/ // _ \\ / __ \\ / ___// /            
 / __  //  __// / / // /   / /             
/_/ /_/ \\___//_/ /_//_/   /_/              
                                           `;

export const ROMHENRI_BANNER_LINES = ROMHENRI_BANNER.split("\n");
