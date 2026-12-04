import * as THREE from 'three';
import * as layout from '@world/layout.js';
import { BoxBatch } from '@engine/world/blocks.js';
import { normalizeOptions, isInSeason } from './options.js';
import { resolvePlacements } from './placement.js';
import { readWorldTrees, replacementContext, createTreeSwap } from './world-trees.js';
import { collectFlightBoxes } from './flight.js';
import { protectedAt } from './generation.js';
import { drawDecorations } from './decorations.js';
import { createHats } from './hats.js';
import { createTreeLights } from './lights.js';
import { createDelivery } from './delivery.js';
import { createSnowWeather } from './snow-weather.js';
import { createFestival } from './festival.js';
import { createChristmasGlow } from './glow.js';
import { createSantaResident } from './resident.js';
import { createPortalTheme } from './portal-decorations.js';
import { createChristmasPhotoFrame } from './photo-frame.js';
import { createChristmasPhotoOutfits } from './photo-outfits.js';
import { createSnowFootprints } from './footprints.js';
import { createCocoaSteam } from './cocoa-steam.js';
import { createChristmasSky } from './night-sky.js';
import { createSleighRide } from './sleigh-ride.js';
import { registerFestivalUI } from './festival-ui.js';
import { createWardrobe } from './wardrobe.js';
import { createPlushies } from './plushies.js';
import { createThemeMenu } from './theme-menu.js';
import { createHudTheme } from './hud-theme.js';

const icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="#efce80" d="M7 0h2v2h2v2H5V2h2z"/><path fill="#4e936d" d="M7 4h2v2h2v2h2v2h2v2H1v-2h2V8h2V6h2z"/><path fill="#a86b4d" d="M6 12h4v4H6z"/><path fill="#dc7665" d="M5 7h2v2H5zm4 3h2v2H9z"/><path fill="#efce80" d="M9 6h2v2H9zm-6 4h2v2H3z"/></svg>';

export default {
  setup(host, rawOptions) {
    if (host.version < 1 || !host.stage?.scene || !host.world?.tiles?.layer || !host.world?.materials?.box) {
      throw Error('Christmas requires Plugin API 1 and the standard Homecraft block materials.');
    }
    const options = normalizeOptions(rawOptions);
    registerFestivalUI(host);
    const detail = options.detail === 'auto' ? globalThis.matchMedia?.('(max-width: 720px), (pointer: coarse)').matches ? 'low' : 'high' : options.detail;
    const reducedMotion = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let root = null;
    let plan = null;
    let swap = null;
    let meshes = [];
    let menu = null;
    let timer = null;
    let hatTimer = null;
    let hats = null;
    let photoOutfits = null;
    let lights = null;
    let glow = null;
    let resident = null;
    let delivery = null;
    let festival = null;
    let footprints = null, steam = null, sky = null;
    let ride = null;
    let wardrobe = null, plushies = null;
    let portalTheme = null;
    let rewardClaimed = false;
    let lightClock = 0;
    let disposed = false;
    let manual = null;
    let eligible = isInSeason(new Date(), options.season);
    const snowWeather = createSnowWeather(host, options.snowWeather);
    const photoFrame = createChristmasPhotoFrame(host, options.photoFrame);
    const hudTheme = createHudTheme(host);

    host.onDispose(() => {
      disposed = true;
      swap?.(false);
      clearInterval(timer);
      clearInterval(hatTimer);
      hats?.dispose();
      snowWeather.dispose();
      hudTheme.dispose();
      portalTheme?.dispose();
      photoFrame.dispose();
      photoOutfits?.dispose();
      wardrobe?.dispose();
      plushies?.dispose();
      ride?.dispose();
      menu?.dispose();
      footprints?.dispose();
      steam?.dispose();
      sky?.dispose();
      glow?.dispose();
      resident?.dispose();
      festival?.dispose();
      delivery?.dispose();
      root?.removeFromParent();
      for (const mesh of meshes) { mesh.geometry.dispose(); mesh.dispose?.(); }
      meshes = [];
      root = null;
    });

    function createDecorations() {
      if (root) return;
      const context = { layout, grid: host.world.grid, nav: host.nav, obstacles: host.world.obstacles, protectedBounds: protectedAt };
      if (options.placement === 'auto' && (options.treeDecorations || options.treeCount)) {
        context.worldTrees = readWorldTrees(host.world);
        if (layout.SPAWN && !options.placements.trees.length && options.treeCount) {
          const treeOwners = new Map();
          for (const tree of context.worldTrees) for (const { mesh, index } of tree.parts) {
            if (!treeOwners.has(mesh)) treeOwners.set(mesh, new Map());
            treeOwners.get(mesh).set(index, tree.id);
          }
          context.boxes = collectFlightBoxes(host, null, { ...layout.SPAWN, y: layout.floorAt?.(layout.SPAWN.x, layout.SPAWN.z) || 0 }, { outdoor: true, includeGlass: true, treeOwners });
          context.forReplacement = tree => replacementContext(context, tree);
        }
      }
      if (['wreaths', 'bows', 'candles', 'garlands', 'reindeer'].some(kind => options.placements[kind].length) && !context.boxes) {
        context.boxes = collectFlightBoxes(host, null, { ...layout.SPAWN, y: 0 }, { outdoor: true, includeGlass: true });
      }
      plan = resolvePlacements(context, options, detail);
      const replaced = plan.trees.find(anchor => anchor.replaces);
      if (replaced) swap = createTreeSwap(context.worldTrees.find(tree => tree.id === replaced.replaces), host.stage.renderer?.shadowMap);
      const batch = new BoxBatch(host.world.tiles.layer);
      drawDecorations(batch, plan, options, detail);
      if (options.portalDecorations) portalTheme = createPortalTheme(host.portal, layout, batch, detail);
      root = new THREE.Group();
      root.name = `plugin:${host.id}`;
      root.userData.plugin = host.id;
      meshes = batch.build(host.world.materials);
      for (const mesh of meshes) { mesh.castShadow = false; root.add(mesh); }
      lights = createTreeLights(meshes, options.animatedLights, reducedMotion);
      glow = createChristmasGlow(root, reducedMotion || !options.animatedLights);
      glow.rebuild(meshes, plan.trees, []);
      host.stage.scene.add(root);
      if (options.snowFootprints) footprints = createSnowFootprints(host, root, detail);
      if (options.cocoaStall.enabled) steam = createCocoaSteam(host, root, detail, reducedMotion);
      if (options.nightSky.enabled) sky = createChristmasSky(host, root, options.nightSky, detail, reducedMotion);
      festival = createFestival(host, root, options, detail, plan, added => {
        meshes.push(...added);
        lights = createTreeLights(meshes, options.animatedLights, reducedMotion);
        glow.rebuild(meshes, plan.trees, root.userData.festivalEntries || []);
        steam?.rebuild(root.userData.festivalEntries || []);
      }, (reward, entry) => {
        if (reward === 'snowman') wardrobe?.unlock('snowman');
        else plushies?.spawn(reward, entry);
      });
      if (options.hats || options.outfit || options.photoOutfits || options.huntGifts.enabled) hats = createHats(host, root, options);
      const addMenuButton = spec => menu.addItem(spec);
      wardrobe = createWardrobe(host, hats, addMenuButton);
      plushies = createPlushies(host, root, () => !!festival?.promptVisible || !!delivery?.visible || !!ride?.getState().riding || !!wardrobe?.getState().open);
      photoOutfits = createChristmasPhotoOutfits(host, hats, options.photoOutfits);
      if (options.daytimeNpc && (options.visit.enabled || options.cocoaStall.enabled)) resident = createSantaResident(host, root, detail, plan, () => festival?.getState().status !== 'planning');
      if (options.visit.enabled) delivery = createDelivery(host, root, options, detail, reducedMotion, () => {
        rewardClaimed = true;
        hats?.setPlayerUnlocked(true);
        wardrobe?.unlock('santa');
      }, visible => festival?.setDeliveryVisible(visible));
      if (options.huntGifts.enabled) ride = createSleighRide(host, root, detail, plan, festival, anchor => {
        delivery?.setActive(false);
        if (!resident) resident = createSantaResident(host, root, detail, plan, () => true);
        resident.setActive(true);
        resident.setRoaming(anchor);
      }, reducedMotion, options.animatedLights, addMenuButton);
      if (plan.skipped.length) console.warn('Christmas skipped unsafe or invalid placements:', plan.skipped);
    }

    function apply() {
      if (disposed) return false;
      const active = manual ?? eligible;
      if (active) createDecorations();
      swap?.(active);
      if (root) root.visible = active;
      portalTheme?.setActive(active);
      photoFrame.setActive(active && options.photoFrame);
      hats?.setPlayerUnlocked(rewardClaimed);
      hats?.setActive(active);
      photoOutfits?.setActive(active);
      wardrobe?.setActive(active);
      plushies?.setActive(active);
      delivery?.setActive(active && !ride?.summoned);
      festival?.setActive(active);
      resident?.setActive(active && (options.daytimeNpc || !!ride?.summoned));
      ride?.setActive(active);
      snowWeather.setActive(active);
      hudTheme.setActive(active);
      footprints?.setActive(active);
      if (!active) sky?.hide();
      menu?.setActive(active, options.showButton && (eligible || manual === true));
      return active;
    }

    function refresh() {
      const next = isInSeason(new Date(), options.season);
      if (!next && eligible) { rewardClaimed = false; ride?.reset(); resident?.setRoaming(null); delivery?.reset(); festival?.reset(); wardrobe?.reset(); plushies?.reset(); }
      if (next !== eligible) manual = null;
      eligible = next;
      return apply();
    }

    const api = {
      setActive(active) { if (disposed) return false; manual = Boolean(active); return apply(); },
      refresh,
      acceptGift() { return !disposed && !!delivery?.accept(); },
      declineGift() { return !disposed && !!delivery?.decline(); },
      openHuntGift(id) { return !disposed && !!festival?.claim(id); },
      interact(id) { return !disposed && !!festival?.claim(id); },
      pickUpPlush(kind) { return !disposed && !!plushies?.take(kind); },
      returnPlush() { return !disposed && !!plushies?.release(); },
      dropPlush() { return !disposed && !!plushies?.release(); },
      setOutfit(selection) { return !disposed && !!wardrobe?.select(selection); },
      summonSanta() { return !disposed && !!ride?.summon(); },
      boardSleigh() { return !disposed && !!ride?.board(); },
      returnSleigh() { return !disposed && !!ride?.returnHome(); },
      dismountSleigh() { return !disposed && !!ride?.dismount(); },
      getState() {
        return {
          active: !!root?.visible && !disposed,
          inSeason: eligible,
          disposed,
          detail,
          drawMeshes: meshes.length + (hats?.getState().drawMeshes || 0) + (delivery?.getState().drawMeshes || 0) + (glow?.getState().drawMeshes || 0) + (resident?.getState().drawMeshes || 0) + (footprints?.getState().drawMeshes || 0) + (steam?.getState().drawMeshes || 0) + (sky?.getState().drawMeshes || 0) + (ride?.getState().drawMeshes || 0) + (plushies?.getState().drawMeshes || 0),
          instances: meshes.reduce((sum, mesh) => sum + mesh.count, 0) + (hats?.getState().instances || 0) + (delivery?.getState().instances || 0) + (glow?.getState().instances || 0) + (resident?.getState().instances || 0),
          hats: hats?.getState() || { count: 0, kinds: [], outfit: false, drawMeshes: 0, instances: 0 },
          photoOutfits: photoOutfits?.getState() || { supported: typeof host.photo?.registerOutfits === 'function', active: false },
          wardrobe: wardrobe?.getState() || null,
          plushies: plushies?.getState() || null,
          rewardClaimed,
          generation: festival?.getState() || { status: 'idle', entries: [], rejected: {} },
          footprints: footprints?.getState() || { count: 0, capacity: 0, drawMeshes: 0 },
          steam: steam?.getState() || { particles: 0, drawMeshes: 0 },
          sky: sky?.getState() || { aurora: false, drawMeshes: 0, meteor: { active: false } },
          ride: ride?.getState() || { total: 0, found: 0, complete: false, summoned: false, riding: false, drawMeshes: 0 },
          lights: lights?.getState() || { enabled: options.animatedLights, bulbs: 0 },
          glow: glow?.getState() || { drawMeshes: 0, instances: 0, visible: false },
          resident: resident?.getState() || { visible: false, status: 'disabled', drawMeshes: 0, instances: 0, position: null },
          portal: portalTheme?.getState() || { enabled: options.portalDecorations, decorated: false, active: false, instances: 0, recolored: 0 },
          photoFrame: photoFrame.getState(),
          delivery: delivery?.getState() || { phase: 'disabled', claimed: false, canClaim: false, drawMeshes: 0, instances: 0 },
          trees: plan?.trees.map(anchor => ({ ...anchor })) || [],
          decoratedTrees: plan?.decoratedTrees.map(({ id, kind, x, y, z }) => ({ id, kind, x, y, z })) || [],
          gifts: plan?.gifts.length || 0,
          wreaths: plan?.wreaths.length || 0,
          garlands: plan?.garlands.length || 0,
          bows: plan?.bows.length || 0,
          candles: plan?.candles.length || 0,
          reindeer: plan?.reindeer.length || 0,
          skipped: plan?.skipped.slice() || [],
          warnings: options.warnings.slice(),
        };
      },
    };
    host.expose(api);
    menu = createThemeMenu(host, icon, active => api.setActive(active));
    for (const warning of options.warnings) console.warn(`Christmas: ${warning}`);
    apply();
    timer = setInterval(refresh, 60000);
    if (options.hats || options.outfit) hatTimer = setInterval(() => hats?.refresh(), 5000);
    document.addEventListener('visibilitychange', refresh, { signal: host.signal });
    return { warmup(on) { festival?.warmup(on); }, update(dt, elapsed) {
      if (disposed || !root?.visible) return;
      const seconds = Number.isFinite(elapsed) ? elapsed : dt;
      lightClock += Math.min(0.25, Math.max(0, Number.isFinite(seconds) ? seconds : 0));
      lights?.update(seconds, !!host.world.isNight?.(), lightClock);
      glow?.update(seconds, host.stage.camera, !!host.world.isNight?.(), lightClock);
      resident?.update(seconds);
      if (!host.rig?.introActive) delivery?.update(seconds, lightClock);
      footprints?.update(dt);
      steam?.update(seconds);
      ride?.update(dt, lightClock);
      sky?.update(dt, seconds, !host.rig?.introActive, !!delivery?.visible);
      plushies?.update();
      hats?.update();
    } };
  },
};
