// Unsplash stock imagery, used only when restaurant-owned images are absent.
const photo=(id,w=800)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
export const heroPhoto=photo('photo-1517248135467-4c7edcad34c4',1800);
export const storyPhoto=photo('photo-1552566626-52f8b828add9',1000);
export function foodPhoto(item){const n=item.name.toLowerCase();if(/biryani|rice|pulao/.test(n))return photo('photo-1563379091339-03246963d96c');if(/naan|roti|bread|paratha/.test(n))return photo('photo-1601050690597-df0568f70950');if(/lassi|juice|shake|tea|coffee|drink/.test(n))return photo('photo-1544145945-f90425340c7e');if(/noodle|chowmein/.test(n))return photo('photo-1569718212165-3a8278d5f624');if(/ice cream|dessert|gulab/.test(n))return photo('photo-1563805042-7684c019e1cb');return photo('photo-1585937421612-70a008356fbe');}
