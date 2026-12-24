export function createCampingSystem(){let camped=false;return {toggle(){camped=!camped;return camped;},get active(){return camped;}};}
