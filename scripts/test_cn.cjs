const { cn } = require('./lib/utils');
const { GC_HERO_TITLE_SIZE_CLASS } = require('./components/girisimco/home/layout-scale.config');

console.log('Result of cn:');
console.log(cn("font-display font-extrabold leading-[1.1] tracking-tight text-[#0B1220] dark:text-foreground", GC_HERO_TITLE_SIZE_CLASS));
