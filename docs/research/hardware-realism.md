# Hardware realism reference dossier

*Internal research, 31 December 2026. Drives the 3D overhaul task `hardware-realism-full-build`.*

## Purpose and use

The workbench's six procedural component models and loose motherboard were readable but
too simple to make anyone stop and stare. This dossier collects real, openly licensed
photographs of the hardware the fictional **AC-01** board stands in for, so the geometry,
proportions, materials and small details come from observed parts rather than guesses.
Reference plates live in `docs/research/hardware-realism/` at 960 px thumbnails and are
**internal study material only**: they are not bundled into the app, not served at runtime
and not redistributed. All in-app visuals remain procedural canvas textures, SVG and
three.js geometry (ADR-7), so the built site has no image or font requests.

## Reference plates and credits

| Local plate | Source (Wikimedia Commons) | Author | License |
|---|---|---|---|
| `motherboard-asrock-trx50.png` | [ASRock TRX50 WS 20240406 HOF1812-HDR RAW-Export 000182](https://commons.wikimedia.org/wiki/File:ASRock_TRX50_WS_20240406_HOF1812-HDR_RAW-Export_000182.png) | PantheraLeo1359531 | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `io-plate-detail.jpg` | [Detailed view of a motherboard's IO plate](https://commons.wikimedia.org/wiki/File:Detailed_view_of_a_motherboard%27s_IO_plate_with_multiple_ports_for_USB,_audio,_and_network_connections.jpg) | Shixart1985 | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| `cpu-socket-lga1200.jpg` | [Intel LGA1200 Socket](https://commons.wikimedia.org/wiki/File:Intel_LGA1200_Socket.jpg) | Gavin Bonshor | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `ddr5-udimm.jpg` | [SK hynix 16GB DDR5-5600 UDIMM](https://commons.wikimedia.org/wiki/File:SK_hynix_16GB_DDR5-5600_UDIMM_HMCG78AGBUA084N_BA.jpg) | ITEagle Europe - Sebastiaan Broekhoven | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `ddr5-vengeance-rgb.jpg` | [2023 Pamięci Corsair Vengeance RGB](https://commons.wikimedia.org/wiki/File:2023_Pami%C4%99ci_Corsair_Vengeance_RGB.jpg) | Jacek Halicki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `m2-nvme-2280.jpg` | [1TB 2280 NVME SSD](https://commons.wikimedia.org/wiki/File:1TB_2280_NVME_SSD.jpg) | User5515 | [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `m2-connector.jpg` | [M.2 connector on a computer motherboard](https://commons.wikimedia.org/wiki/File:M.2_connector_on_a_computer_motherboard.jpg) | Dsimic | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `gpu-strix-rtx4090.jpg` | [Asus Strix RTX 4090 operational corner view](https://commons.wikimedia.org/wiki/File:Asus_Strix_RTX_4090_operational_corner_view.jpg) | Benlisquare | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `cpu-tower-cooler.jpg` | [Alpenföhn Nordwand CPU tower cooler](https://commons.wikimedia.org/wiki/File:Alpenf%C3%B6hn_Nordwand_%E2%80%93_CPU_tower_cooler-front_oblique_PNr%C2%B00303.jpg) | D-Kuru | [CC BY-SA 3.0 AT](https://creativecommons.org/licenses/by-sa/3.0/at/deed.en) |
| `tower-interior-2025.jpg` | [2025 Wnętrze komputera PC](https://commons.wikimedia.org/wiki/File:2025_Wn%C4%99trze_komputera_PC.jpg) | Jacek Halicki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `tower-interior-2026.jpg` | [2026 Wnętrze komputera PC](https://commons.wikimedia.org/wiki/File:2026_Wn%C4%99trze_komputera_PC.jpg) | Jacek Halicki | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `atx-case-interior.jpg` | [ATX computer case - left - 2018-05-18](https://commons.wikimedia.org/wiki/File:ATX_computer_case_-_left_-_2018-05-18.jpg) | Bretwa | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |

License texts: <https://creativecommons.org/licenses/by/4.0/>, <https://creativecommons.org/licenses/by/2.0/>,
<https://creativecommons.org/licenses/by-sa/4.0/>, <https://creativecommons.org/licenses/by-sa/3.0/at/deed.en>,
<https://creativecommons.org/publicdomain/zero/1.0/>. Files were fetched as 960 px
Wikimedia thumbnails on 2026-12-31.

## What the references show

### Motherboard and PCB (`motherboard-asrock-trx50.png`, `io-plate-detail.jpg`)

- Dark matte solder mask with a fine, slightly uneven sheen; dense copper trace bundles
  are visible *through* the mask, fanning from the CPU socket to DIMM slots, PCIe lanes,
  M.2 sockets and the rear I/O cluster.
- Rows of gold-ringed plated mounting holes, each with a screw head in an assembled board.
- LGA socket: brushed steel retention frame with two load-plate rails, corner posts and a
  long wire load lever, a dense field of gold contact pins inside, and a dark plastic
  stiffener frame.
- Four DIMM slots with latches at both ends, molded keying ribs, and silkscreen labels
  printed beside each slot.
- PCIe slots: long x16 slot with a steel armor sleeve and latch, shorter x1/x4 slots, and
  gold contact fingers visible inside.
- VRM: finned anodized heatsinks over chokes and solid polymer capacitors; heatpipes and
  mounting spring screws on the larger boards; chokes are square ferrite blocks with a
  slightly glossy top and a stamped part code.
- Rear I/O: stacked metal-shielded USB-A ports (blue insert for 10 Gb/s), USB-C, RJ45 with
  gold pins and link LEDs, HDMI, three colour-coded 3.5 mm audio jacks (green, pink, blue),
  a Wi-Fi antenna block, a BIOS flashback button and a small POST code display; printed
  port labels sit beside the connectors.
- Chipset under a finned heatsink with a decorative nameplate; M.2 slots have a socket
  connector, a 2280 standoff and screw, and often a silkscreen slot label.
- 24-pin ATX power header at the right edge with 2×12 keyed pin cells, a retention latch
  and a white/cream plastic body; 8-pin EPS header near the top-left.
- Right-angle SATA ports, fan headers, front-panel header pins, CMOS coin cell in a metal
  holder, a socketed SOIC BIOS chip, audio-section capacitors and a subtle isolation line
  in the silkscreen.

### Processor package (`cpu-socket-lga1200.jpg`)

- LGA package: thin green/dark substrate slightly larger than the IHS, with a ring of
  small SMD capacitors under the spreader and a gold pin-1 triangle. The IHS is a
  brushed nickel-silver rectangle with rounded corners, a raised step and dark
  laser-etched markings. Side notches key the package into the socket.

### DDR5 memory (`ddr5-udimm.jpg`, `ddr5-vengeance-rgb.jpg`)

- DIMM: black PCB with a row of gold edge fingers and an off-centre key notch; eight
  DRAM packages per side in two banks, a central PMIC and SPD hub, and tiny decoupling
  capacitors. The Vengeance-style module adds a dark brushed-aluminium heat spreader
  with angular facets, a printed wordmark, a thin top light bar and a visible PCB strip
  under the spreader. Gold contact fingers have slight wear.

### NVMe drive (`m2-nvme-2280.jpg`, `m2-connector.jpg`)

- M.2 2280: narrow black PCB with M-key gold fingers and a semicircular screw notch;
  a rectangular controller package, a DRAM package and one or two NAND packages
  (larger, matte black, small white pin-1 dot). The label on the drive is a printed
  white/graphite sticker. The motherboard M.2 socket is a low dark plastic block with a
  fine pin row, and a brass standoff sits at 2280 for the retention screw.
- Some boards ship a copper or dark aluminium heat spreader over the drive; the AC-01
  keeps the drive's copper spreader but adds a dark printed label.

### GPU (`gpu-strix-rtx4090.jpg`)

- Triple-fan shroud: angular dark housing with three axial fans, each with many curved
  blades and a central hub label; a brushed metal/graphite backplate with cut-outs;
  a PCIe bracket with display outputs; 12V-2×6 / 8-pin power connectors on the top edge;
  a thick fin stack visible at the card's edge; a subtle RGB accent line on the shroud
  edge. The card is long and heavy, often with a support bracket.

### CPU tower cooler (`cpu-tower-cooler.jpg`)

- Tower heatsink: a stack (40–50) of thin aluminium fins threaded onto four to six
  nickel-plated heatpipes that are flattened into a base block clamped to the CPU with a
  crossbar and two spring screws. A 120 mm fan is clipped to the front with rubber
  anti-vibration pads; the fin stack has a wide, deep profile. The top fin is often
  finished with a cap plate.

### Full tower interior (`tower-interior-2025.jpg`, `tower-interior-2026.jpg`, `atx-case-interior.jpg`)

- Mid-tower layout: steel frame, tempered glass left side panel with dark tinted edges,
  motherboard tray with cable-routing grommets, PSU basement/shroud along the bottom,
  front intake fans with halo lighting, a top exhaust fan, a rear exhaust fan, a tower
  cooler or AIO radiator, a long horizontal GPU (or a vertical GPU on a riser), braided
  24-pin and PCIe cables, and a GPU support bracket. Fans have circular frames, seven to
  nine curved blades and a hub label; case interiors mix matte black powder coat, brushed
  aluminium and subtle white/blue lighting.

## How the observations became procedural detail

| Reference observation | Implementation |
|---|---|
| Dense traces under solder mask, silkscreen labels, gold vias, mounting rings | `components/scene/pcb-textures.ts`: layered PCB canvas with copper trace bundles, teardrops, via fields, silk outlines, reference designators (CPU0, DIMM_A1, PCIEX16_1, M2_1, SATA0, F_PANEL, etc.), gold test pads and finer PCB weave/fiberglass speckle |
| LGA socket frame, lever and pin field | `components/scene/part-models.tsx` CPU: steel load plate, corner posts, load lever, instanced gold pins, substrate with SMD ring, IHS with etched marking and pin-1 triangle |
| DIMM slots, latches, heat spreaders, DRAM/PMIC/SPD, RGB bar | `components/scene/part-models.tsx` memory: latched slot bodies, populated DIMMs with PCB, gold fingers, DRAM IC banks, PMIC/SPD, brushed aluminium spreader with badge, glowing top diffuser |
| M.2 socket, standoff, controller/DRAM/NAND, copper spreader | `components/scene/part-models.tsx` storage: two slots, keyed socket, standoffs, drive PCB, fingers, controller, NAND/DRAM packages, copper spreader label, screw with notch, activity LED |
| Chipset heatsink with fins, fan and nameplate | `components/scene/part-models.tsx` fabric: anodized block, fin array, ring shroud, spinning 9-blade fan with hub decal, badge plate, mounting screws |
| Rear I/O stack with labelled ports | `components/scene/part-models.tsx` I/O: shield block, stacked USB-A/USB-C, RJ45 with pins, HDMI, colour-ringed audio jacks, Wi-Fi block, BIOS button, POST display, audio isolation line, controller |
| VRM chokes, capacitors, finned heatsinks | `components/scene/board.tsx` + `part-models.tsx` power: heatsink fins and heatpipe, 8+2 chokes with stamped tops, solid capacitors, DrMOS packages, rail glow |
| Tower case, glass, GPU, tower cooler, fans, shroud, cables | `components/scene/tower-build.tsx`: full build view — frame, trays, glass panel, three-fan vertical GPU, tower cooler with fin stack and heatpipes, front/top/rear halo fans, PSU shroud, braided 24-pin/8-pin/PCIe cables, support bracket, ambient light bars |

## Guardrails

- No downloaded photo is loaded by the app; all photos are for studying shapes and
  proportions only. This keeps the site offline-capable and free of third-party requests.
- Keep real-world references generic: no manufacturer logos or trademarked names are
  reproduced. Fictional Alpha Centauri markings (AC-01, Schema Overlord, made for
  Jeffrey, Christmas 2026) stay on the parts.
- Performance budget: prefer instanced repeated parts (LGA pins, case fans where
  possible), low-segment cylinders, and canvas textures over micro-geometry; keep the
  software-WebGL Playwright journeys within their 240 s per-test timeouts.
