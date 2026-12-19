type Detail = string | number | null;
export type VehicleDetails = Partial<Record<
  'group' | 'groupEn' | 'make' | 'makeEn' | 'model' | 'modelEn' | 'generation' | 'facelift' | 'trim' | 'trimEn' | 'variant' | 'year' |
  'fromYear' | 'toYear' | 'productionFrom' | 'productionTo' | 'chassis' | 'engineCode' | 'displacementCc' |
  'fuel' | 'aspiration' | 'powerHp' | 'gearboxType' | 'gearboxCode' | 'gears' | 'drive' | 'doors' |
  'market' | 'modification' | 'framePrefix', Detail>>;

export function vehicleSummary(v: VehicleDetails) {
  const from = v.productionFrom || v.fromYear;
  const to = v.productionTo || v.toYear;
  const period = from && to && String(from) === String(to) ? from :
    [from && 'از ' + from, to && 'تا ' + to].filter(Boolean).join(' ');
  const names = (local: Detail | undefined, english: Detail | undefined) =>
    [local, local !== english && english].filter(Boolean).join(' / ');
  const model = [v.make, v.model].filter(Boolean).join(' ');
  const englishModel = v.makeEn || v.modelEn ? [v.makeEn || v.make, v.modelEn || v.model].filter(Boolean).join(' ') : '';
  return [names(v.group, v.groupEn), names(model, englishModel), v.generation, v.facelift,
    names(v.trim, v.trimEn), v.variant,
    v.year || period, v.chassis, v.engineCode, v.displacementCc && v.displacementCc + ' cc',
    v.fuel, v.aspiration, v.powerHp && v.powerHp + ' hp', v.gearboxType, v.gearboxCode,
    v.gears && v.gears + ' دنده', v.drive, v.doors && v.doors + ' در', v.market, v.modification, v.framePrefix,
  ].filter(Boolean).map(part => '\u2068' + part + '\u2069').join(' | ');
}
