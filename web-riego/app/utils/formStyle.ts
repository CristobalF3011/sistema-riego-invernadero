export const formSwitchUi = {
  base: "data-[state=checked]:bg-brand-green focus-visible:outline-brand-green",
  icon: "group-data-[state=checked]:text-brand-green",
} as const;

export const formRadioGroupUi = {
  base: "focus-visible:outline-brand-green",
  indicator: "bg-brand-green",
} as const;

export const formBtnOutlineCTOUi = {
  base: "ring-brand-green/50 text-brand-green hover:bg-brand-green/10",
  indicator: "bg-brand-green",
} as const;

export const formBtnCTOUi = {
  base: "bg-brand-green text-white hover:bg-brand-green/90 active:bg-brand-green/80 ring-1 ring-transparent focus-visible:ring-brand-green/50",
  indicator: "bg-white",
} as const;

export const formBtnError = {
  base: "bg-brand-red text-white hover:bg-brand-red/90 active:bg-brand-red/80 ring-1 ring-transparent focus-visible:ring-brand-red/50",
  indicator: "bg-white",
} as const;