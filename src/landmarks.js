import * as T from 'three';
import { workshop } from './geometry.js';
import { finishes } from './finishes.js';
import { vegetation } from './flora.js';
import { architecture } from './architecture.js';
import { landscape } from './landscape.js';
import { channels } from './water.js';
import { walkwayHeight } from './height.js';
import { positions, place, trails, sections, bridgeLocal } from './plan.js';
const eye = (id, h = 1.77) => place(positions[id], 0, h);
const next = (id, k = 31) => {
  const segment = sections.find((s) => s.stops[id] !== undefined && s.path.length > s.stops[id] + k);
  return place(segment.path[segment.stops[id] + k], 0, 1.72);
};
const shots = [
  [
    'moon',
    '月华天街',
    '半月形的村落沿丹崖而建，玄天太素宫隔谷正对香炉峰。',
    [91, 244, -246],
    [-126, 165, 39],
    3,
  ],
  [
    'taisu',
    '玄天太素宫',
    '红柱、绿瓦、彩幡与双重飞檐，沿石阶穿过宫门。',
    [-156, 167.04, 72],
    [-156, 172.93, 103],
    3,
    true,
  ],
  [
    'yuxu',
    '玉虚宫',
    '朱墙嵌在内凹的崖壁底下，岩檐像一层更大的屋顶。',
    [-824.72, 117.21, 208.78],
    [-801, 116.61, 181.93],
    4,
  ],
  [
    'bridge',
    '登封桥',
    '九道青石拱券横跨横江。桥南便是霞客古道。',
    bridgeLocal(408, -126.77, -1362),
    bridgeLocal(505, -135.43, -1291),
    1,
  ],
  [
    'gate',
    '一天门',
    '象鼻岩下的天然通道，走出洞口就到真仙洞府。',
    [307, 156.03, -136],
    [287, 161.72, -128],
    2,
    true,
  ],
  [
    'incense',
    '香炉峰',
    '孤峰上铁亭的轮廓，被背后的山色勾勒出来。',
    [-74, 210, -80],
    [-156, 175, -142],
    3,
  ],
  [
    'cliff',
    '真仙洞府',
    '红岩之下五座洞府并立，崖上题刻天开神秀。',
    [228, 159.42, -73.14],
    [218, 162.66, -104.31],
    2,
    true,
  ],
  [
    'shou',
    '寿字岩',
    '循着金色笔画看红砂岩上细密的层纹。',
    [390, 150.21, -131.1],
    [386, 153.01, -144.6],
    2,
    true,
  ],
  ['street', '徽州人家', '青石路旁的木格窗和高低错落的马头墙。', eye('plum'), next('plum'), 3, true],
  [
    'cable',
    '齐云索道',
    '从横江边沿山坡爬升，越过树林抵达望仙楼。',
    eye('air'),
    eye('lower'),
    9,
    true,
  ],
  [
    'heng',
    '横江北岸',
    '横江两岸村庄散落，石坊下可见长桥。',
    eye('gate'),
    eye('stone', 3.46),
    1,
    true,
  ],
  [
    'wharf',
    '横江码头',
    '水道随山脚转弯，江上游筏点点。',
    bridgeLocal(732, -117, -1174),
    bridgeLocal(625, -142, -1282),
    8,
    true,
  ],
  [
    'xu',
    '霞客古道',
    '过天下第一名山坊，沿古道上山。',
    [1269, -132, -966],
    [1250, -131, -951],
    1,
    true,
  ],
  ['rest', '九里十三亭', '山道随坡岭折返，古亭点在浓绿之间。', eye('stop7'), next('stop7'), 1, true],
  [
    'wang',
    '望仙楼',
    '登山古道与索道在这里会合，向西进入洞天福地。',
    [659, 157, -157],
    [635, 159.13, -153],
    2,
    true,
  ],
  [
    'dream',
    '梦真桥',
    '峰顶的回路从东南山脊下到这里。',
    [542, 150.78, -92.62],
    [528, 149.87, -92.92],
    2,
    true,
  ],
  [
    'arch',
    '洞天坊',
    '穿过石坊，沿着摩崖石刻看丹霞的颜色。',
    [465, 146, -134],
    [444, 148, -136],
    2,
    true,
  ],
  ['third', '三天门', '过天门后依山转弯，前面便是天街。', eye('gate3'), next('villagegate'), 3, true],
  [
    'altar',
    '太素宫内院',
    '从外殿的柱列之间进入玄天殿前。',
    [-156, 168.49, 109],
    [-156, 171.12, 133],
    3,
    true,
  ],
  [
    'bottle',
    '小壶天',
    '葫芦形石门把山道框成一幅小景。',
    [-454, 139.5, 50],
    [-460, 137.7, 65],
    4,
    true,
  ],
  ['wind', '风虎关', '绕过长生楼后，沿着山腰进关。', eye('wind'), next('wind'), 4, true],
  [
    'slit',
    '一线天',
    '两排红岩夹出狭长的通道，抬头可见一线天空。',
    eye('slit'),
    next('slit'),
    5,
    true,
  ],
  ['ziyun', '紫云关', '石径迂回，前方是方腊洞和方腊寨。', eye('ziyun'), next('ziyun'), 5, true],
  [
    'camp',
    '方腊寨',
    '从北壁洞口循栈道登上独耸峰，峰顶有平坦的寨址。',
    [-1108, 273.6, 229],
    [-1139, 266.63, 215],
    5,
    true,
  ],
  [
    'cave',
    '方腊洞',
    '栈道沿岩壁向上，洞口藏在独耸峰北壁。',
    [-1147.1, 157.8, 101.93],
    [-1148, 158.6, 121],
    5,
    true,
  ],
  [
    'dusong',
    '独耸峰',
    '峰顶平缓，山腰的步道蜿蜒盘绕在丹崖上。',
    [-1345, 287, 86],
    [-1130, 201, 214],
    5,
  ],
  ['plank', '悬崖栈道', '栈道和仿枝护栏贴着山腰延伸。', eye('plank'), next('plank'), 5, true],
  [
    'peak',
    '最高峰',
    '越过白岳岭，登上海拔约五百八十五米的最高峰。',
    [-158, 307, 215],
    [-197, 181, -303],
    6,
    true,
  ],
  ['ridge', '凌虚道', '回程沿山脊走过展诰峰一带的林间步道。', eye('high'), next('high'), 6, true],
  [
    'valley',
    '横江山水',
    '从高处俯瞰山脚的河道、村庄和索道。',
    [859, 318, -588],
    [1247, -76, -1156],
    10,
  ],
];
export const views = shots.map(([id, name, desc, eye, target, route, fixed = false]) => ({
  id,
  name,
  desc,
  eye,
  target,
  route,
  fixed,
}));
export function buildLandmarks({ scene, height }) {
  const g = workshop(scene),
    m = finishes(),
    obstacles = [];
  const lights = new T.MeshStandardMaterial({
    name: '灯光',
    emissive: 0xff992d,
    emissiveIntensity: 1.5,
    color: 0xd65b22,
  });
  const plants = vegetation(scene, height, g, m, obstacles);
  architecture(g, m, lights);
  landscape(g, m, plants, height, obstacles);
  const water = channels(scene, g, m, height);
  plants.understory();
  return {
    views,
    trails,
    obstacles,
    walk: trails[0].walk,
    walkwayHeight,
    ride: water.ride,
    update(t, camera, options) {
      lights.emissiveIntensity = options.mode === 'night' ? 4 : 0.66;
      water.update(t);
    },
  };
}
