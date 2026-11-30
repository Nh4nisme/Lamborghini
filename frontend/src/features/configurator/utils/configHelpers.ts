import type {
    CarConfiguration,
    PaintColor,
    RimOption,
    InteriorTrim,
    CaliperOption,
    TireOption,
} from '../types'
import {
    PAINT_COLORS,
    RIMS,
    CALIPERS,
    INTERIOR_TRIMS,
} from '../data/lamborghiniData'
import { findCarModelByName } from '../data/modelCatalog'

/**
 * Maps a car's version name (`ten_phien_ban`, e.g. "Huracán EVO Spyder") to its 3D GLB studio model.
 * The lookup goes by name, not by `ma_xe`: the backend has many versions per family
 * (ma_xe 4 is a Huracán, Urus starts at 8), so a fixed id table picks the wrong car.
 * Returns null while the name is unknown or for a car without a GLB, so no wrong model gets downloaded.
 */
export function getModelForCar(tenPhienBan?: string | null): { url: string; name: string } | null {
    const model = tenPhienBan ? findCarModelByName(tenPhienBan) : undefined
    return model ? { url: model.modelUrl, name: `${model.displayName} (3D Studio)` } : null
}

/** Creates the baseline CarConfiguration for a car, identified by its version name. */
export function createDefaultConfig(tenPhienBan?: string | null): CarConfiguration {
    const modelData = getModelForCar(tenPhienBan)
    return {
        model: 'Revuelto HPEV',
        exteriorColor: PAINT_COLORS[0],
        rim: RIMS[0],
        caliper: CALIPERS[0],
        tire: null,
        carbonLower: 'body',
        carbonUpper: 'body',
        exhaust: 'matt_black',
        spoilerPosition: 'retracted',
        doorsOpen: false,
        lightsOn: true,
        engineStarted: false,
        interiorTrim: INTERIOR_TRIMS[0],
        contrastStitchingHex: '#ffcc00',
        carbonInterior: false,
        environment: 'envstudionewnight',
        currency: 'VND',
        language: 'VIE',
        loungeMode: false,
        activeTab: 'colors',
        viewMode: 'exterior',
        customModelUrl: modelData?.url ?? null,
        customModelName: modelData?.name ?? null,
    }
}

export interface ConfigOptionPools {
    paints: PaintColor[]
    rims: RimOption[]
    interiors: InteriorTrim[]
    calipers: CaliperOption[]
    tires: TireOption[]
}

/**
 * Applies a list of database `maTuyChon` IDs (from an imported share code)
 * onto a base `CarConfiguration`, matching each ID against the loaded option pools.
 */
export function applySharedOptionsToConfig(
    base: CarConfiguration,
    optionIds: number[],
    pools: ConfigOptionPools
): CarConfiguration {
    if (!optionIds || optionIds.length === 0) return base

    const idSet = new Set(optionIds.map((id) => String(id)))
    const next = { ...base }

    const matchedPaint = pools.paints.find((p) => idSet.has(p.id))
    if (matchedPaint) next.exteriorColor = matchedPaint

    const matchedRim = pools.rims.find((r) => idSet.has(r.id))
    if (matchedRim) next.rim = matchedRim

    const matchedInterior = pools.interiors.find((t) => idSet.has(t.id))
    if (matchedInterior) next.interiorTrim = matchedInterior

    const matchedCaliper = pools.calipers.find((c) => idSet.has(c.id))
    if (matchedCaliper) next.caliper = matchedCaliper

    const matchedTire = pools.tires.find((t) => idSet.has(t.id))
    if (matchedTire) {
        next.tire = matchedTire
    } else if (pools.tires.length === 0) {
        next.tire = null
    }

    return next
}
