# 齐云山 · 安徽休宁 ｜ Mount Qiyun

**[在线游览 · Live tour ↗](https://ironadd.github.io/qiyunshan-3d/)**　·　[模型下载 · Blender + GLB](https://github.com/ironadd/qiyunshan-3d/releases/latest/download/qiyunshan-3d-models.zip)　·　[山河入境 · Explore China in 3D](https://ironadd.github.io/)

从登封桥走到月华天街，沿丹霞岩壁寻找摩崖石刻与玉虚宫。<br>
[Walk along Yuehua Street](https://ironadd.github.io/qiyunshan-3d/#moon) and look beyond the white walls and dark tiles for the iron pavilion on a solitary peak. Nearby paths lead to cliff inscriptions and Yuxu Palace.

[![月华天街与香炉峰](docs/preview.jpg)](https://ironadd.github.io/qiyunshan-3d/)

[版本记录](https://github.com/ironadd/qiyunshan-3d/releases)

从[登封桥](https://ironadd.github.io/qiyunshan-3d/#bridge)走进白岳，沿霞客古道歇脚十三亭，或直接[乘坐齐云索道](https://ironadd.github.io/qiyunshan-3d/#cable/walk/10/0)到望仙楼。穿过一天门，沿丹霞岩壁看[摩崖石刻](https://ironadd.github.io/qiyunshan-3d/#cliff)。转过三天门，便能看到沿山弯曲的[月华天街](https://ironadd.github.io/qiyunshan-3d/#moon)。

街上有白墙黛瓦的徽州民居，走进[玄天太素宫](https://ironadd.github.io/qiyunshan-3d/#taisu)，回头能望见孤峰上的铁亭。继续向西，穿过小壶天的葫芦门，停在[玉虚宫](https://ironadd.github.io/qiyunshan-3d/#yuxu)前看岩檐。走过一线天和方腊寨，再沿山脊登顶。

## 游线与操作

场景用 Three.js 实时生成，提供 30 个机位、11 条虚拟游线。网页可直接浏览，模型包供本地编辑与渲染。

| 游线 | 场景内里程 | 看点 |
| --- | ---: | --- |
| 霞客古道登白岳 | 6.83 km | 过桥起步，穿月华街、访玉虚宫，走到最高峰 |
| 横江与九里十三亭 | 2.38 km | 双坊九孔桥、岩前村与古道沿线亭台 |
| 一天门 | 0.60 km | 寿字岩、象鼻岩、五处洞府与三天门 |
| 太素宫支线 | 0.36 km | 从月华街东端走进山门内院 |
| 小壶天与玉虚宫 | 1.19 km | 马头墙、风虎关和紫霄崖下的朱墙 |
| 方腊寨登顶 | 2.66 km | 一线天、紫云关、丹霞长廊与悬崖栈道 |
| 凌虚道 | 1.01 km | 从峰顶下到梦真桥，再回望仙楼 |
| 山顶环线 | 5.46 km | 从望仙楼出发，经天街、玉虚宫与最高峰返回 |
| 横江北岸乘索道 | 2.64 km | 登封桥、江边小路、索道与望仙楼 |
| 索道直达 | 1.63 km | 单独乘坐缆车，俯看山林 |
| 白岳大环线 | 10.48 km | 徒步上山，走完山顶环线，乘索道下山回到桥北 |

- 选择「巡游」依次切换机位，选择「登山」自动走向最高峰。选「徒步」切换路线，可随时跳站、拖动高程图或暂停。复制地址可保留机位、路线和里程。
- 桌面上拖动环顾、滚轮缩放，← → 换机位。徒步时用 W / S 前后走、A / D 横移，Shift 加速，Esc 退出。按 H 隐藏界面。
- 手机可单指环顾、双指缩放，徒步时按住屏幕箭头前进或后退。光照菜单可选择日出、晴昼、晚霞或月夜，调整云量、积雪、画质和动画。环境声默认关闭，可手动开启风声、水声和脚步声。

**游览范围**　景区顺序参考公开游览资料，地形来自公开高程。洞府、庙宇、村落、河床和登山设施均为程序化景观重建。桥和牌坊参照实景比例，路网与索道按游览效果布置。玉虚宫用一组朱墙、石造门楼和香炉表现临崖宫观，合并了相邻院落，调整了朝向。部分位置、坡度、亭名和建筑精简。题刻表达字义和位置，未摹刻原迹。表中里程是场景内的三维弧长。请勿将其作为实地导航、测绘、文物记录或判断景区开放情况的依据。

## 制作方法

- 高程以北纬 29.80833°、东经 118.03250° 为局部坐标原点，Y = 0 对应海拔 300 米。向东为 +X，向南为 +Z，向上为 +Y。Copernicus GLO-30 高程重采样为 1537 × 1537 个点，间距 24 米，量化步长 0.25 米，覆盖约 36.9 千米见方。采样和量化步长不代表实测精度。
- 丹崖使用砂岩剖面、节理与水蚀纹理，寿字岩和真仙洞府的刻字按岩壁起伏投影。太素宫与玉虚宫分别制作重檐、彩幡、门额和院墙。天街沿步道曲线布置马头墙、格窗、店面与石栏。登封桥的桥拱、栏柱、石坊与江面使用同一局部坐标系。
- WebGL 2 使用分块地形、局部阴影、远山遮蔽和体积云。GLB 包含约 24.6 千米见方的地形、机位、道观、岩壁、树冠、索道、船只和静态水面。Blender 脚本补齐远山并设置天光、日照和大气透视，贴图打包进文件。移动座舱、天色、云层及水流动画在网页运行。

## 构建与导出

建议使用 Node.js 20 或更新版本。无需重新下载高程即可运行。

```sh
npm ci
npm run dev
npm test
npm run build
npm run export
```

`npm run build` 会先运行测试，再将网页输出到 `dist/`。测试会检查地形、步级、全部机位正前方四米的遮挡、主要建筑视线、路线长度和飞行净空。程序沿白岳大环线及太素宫支线每隔 0.28 米在 5 个横向位置检测真实三角面，沿陆路每隔 0.27 米对路中和两侧做垂直落脚测试。

导出命令生成 `exports/qiyunshan-3d.glb`，也可在命令末尾指定文件名。题字使用系统字体，建议安装支持中文的楷体或思源宋体。在装有 Blender 5.3 的系统上运行下列命令可生成打包的 `.blend` 和 `.jpg`，加上 `--preview-only` 仅保存预览。

```sh
blender -b --factory-startup -P tools/blender_scene.py -- --width 1600 --samples 32
```

若要重建高程和纹理，请安装 Python 3、NumPy、SciPy 和 Pillow。第一步下载公开的 GLO-30 瓦片，可在命令尾部指定已有缓存目录。后两步分别烘焙三种太阳方向的地形阴影和程序化岩石纹理。

```sh
python tools/terrain.py
python tools/shade.py
python tools/stone.py
```

## 资料与照片

- 方腊洞参考[独耸峰绝壁与栈道](https://www.sohu.com/a/352330617_366245)和[洞口与周边山道](https://gs.ctrip.com/html5/you/travels/2610/4131921.html)。
- 游线与景观参考[国家体育总局的霞客古道登高赛报道](https://www.sport.gov.cn/n14471/n14483/n14520/c27663209/content.html)、[生态中国网的齐云山介绍](https://www.eco.gov.cn/news_info/49444.html)、[环线徒步游记](https://blog.ops-coffee.com/r/china-travel-layoff-trip-day10-xiuning-qiyunshan)、[独耸峰与方腊寨](https://www.sohu.com/a/654215377_121663153)和[齐云山考察记](https://cnxxk.com.cn/list_15/55.html)。桥身尺寸参考[登封桥](https://zh.wikipedia.org/wiki/登封桥)，宫观朝向参考[道教文化资料库](https://zh.daoinfo.org/index.php?title=齊雲山太素宮&variant=zh-hans)。
- 实景照片来自 Wikimedia Commons。比对了[天街与丹霞地貌](https://commons.wikimedia.org/wiki/File:Qiyun_Shan_panorama.JPG)、[玄天太素宫门楼](https://commons.wikimedia.org/wiki/File:Qiyun_Shan_temple.JPG)、[岩下洞府](https://commons.wikimedia.org/wiki/File:Qiyun_Shan_sacred_cliff.JPG)、[寿字岩](https://commons.wikimedia.org/wiki/File:Xiuning_Qiyun_Shan_2015.06.28_13-48-26.jpg)、[天开神秀石刻](https://commons.wikimedia.org/wiki/File:齐云山石刻.jpg)、[玉虚宫外景](https://commons.wikimedia.org/wiki/File:Yuxu_Palace_in_Mount_Qiyun_01_2015-05.JPG)与[门楼细节](https://commons.wikimedia.org/wiki/File:Yuxu_Palace_in_Mount_Qiyun_07_2015-05.JPG)、[登封桥石坊](https://commons.wikimedia.org/wiki/File:Dengfeng_Bridge_20250810_03.jpg)和[拱券与桥墩](https://commons.wikimedia.org/wiki/File:Dengfeng_Bridge_06_2015-05.JPG)。照片仅用于观察，没有嵌入项目或转作贴图。

## 许可

项目由 AI 辅助编程与建模，原创代码、程序纹理和原创几何采用 [MIT](LICENSE)。[Three.js](public/THREE-LICENSE.txt) 保留原许可。高程及相关衍生成果单独适用 [Copernicus 数据条款、署名及免责说明](public/DATA.txt)，再分发相关地形和模型时须一并保留。

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

## 下一站 · Where to next?

<table>
<tr>
<td align="center" width="33%"><a href="https://ironadd.github.io/longhushan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/longhushan.webp" alt="龙虎山 · Mount Longhu"><br><strong>龙虎山</strong><br><sub>Mount Longhu</sub></a><br><a href="https://github.com/ironadd/longhushan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/huangshan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/huangshan.webp" alt="黄山 · Huangshan"><br><strong>黄山</strong><br><sub>Huangshan</sub></a><br><a href="https://github.com/ironadd/huangshan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/jiuhuashan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/jiuhuashan.webp" alt="九华山 · Mount Jiuhua"><br><strong>九华山</strong><br><sub>Mount Jiuhua</sub></a><br><a href="https://github.com/ironadd/jiuhuashan-3d">源码 · Code</a></td>
</tr>
</table>

**[山河入境 · 数字中国 3D 山河](https://ironadd.github.io/)**　·　[查找游线 · Find a route](https://ironadd.github.io/#routes)　·　[系列索引 · All 35 projects](https://github.com/ironadd/ironadd.github.io)

---

**[访问统计说明 · Privacy](https://ironadd.github.io/privacy.html)**　官方演示页只按日期和项目汇总浏览次数，不设置统计 Cookie。自行部署的副本不会上报。

The official demo counts page views by day and project. No analytics cookies. Self-hosted copies do not report.
