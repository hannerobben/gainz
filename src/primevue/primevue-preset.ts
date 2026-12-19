import Aura from '@primevue/themes/aura';
import { definePreset } from '@primevue/themes';
import { glass, palette } from '../theme/tokens.ts';

// Gainz "Glass" theme: dark-only. Activated by the `app-dark` class on <html> (see primevue.ts).
// Surfaces are translucent; blur and shadows are added globally in style.scss.
export const primevuePreset = definePreset(Aura, {
    primitive: {
        gold: {
            50: '#FDF8EC',
            100: '#F9EDCA',
            200: '#F2DC98',
            300: '#EDD27C',
            400: palette.gold,
            500: '#D9B44A',
            600: palette.goldDeep,
            700: '#A07828',
            800: '#7A5B1E',
            900: '#5A4015',
            950: '#3C280D'
        },
        ink: {
            0: '#FFFFFF',
            50: '#E8E9F2',
            100: '#C5C8E3',
            200: '#9DA2D0',
            300: '#747CBD',
            400: '#5A5F86',
            500: '#3D4270',
            600: '#272C58',
            700: '#1D2150',
            800: '#171A45',
            900: '#12153A',
            950: palette.ink
        }
    },
    semantic: {
        primary: {
            50: '{gold.50}',
            100: '{gold.100}',
            200: '{gold.200}',
            300: '{gold.300}',
            400: '{gold.400}',
            500: '{gold.500}',
            600: '{gold.600}',
            700: '{gold.700}',
            800: '{gold.800}',
            900: '{gold.900}',
            950: '{gold.950}'
        },
        colorScheme: {
            dark: {
                surface: {
                    0: '#FFFFFF',
                    50: '{ink.50}',
                    100: '{ink.100}',
                    200: '{ink.200}',
                    300: '{ink.300}',
                    400: '{ink.400}',
                    500: '{ink.500}',
                    600: '{ink.600}',
                    700: '{ink.700}',
                    800: '{ink.800}',
                    900: '{ink.900}',
                    950: '{ink.950}'
                },
                primary: {
                    color: '{gold.400}',
                    contrastColor: palette.navy,
                    hoverColor: '{gold.300}',
                    activeColor: '{gold.200}'
                },
                highlight: {
                    background: 'rgba(233, 201, 95, 0.16)',
                    focusBackground: 'rgba(233, 201, 95, 0.24)',
                    color: palette.gold,
                    focusColor: palette.gold
                },
                text: {
                    color: palette.text,
                    hoverColor: '#FFFFFF',
                    mutedColor: palette.textMuted,
                    hoverMutedColor: palette.text
                },
                content: {
                    background: glass.bg,
                    hoverBackground: glass.bgHover,
                    borderColor: glass.border,
                    color: palette.text,
                    hoverColor: '#FFFFFF'
                },
                formField: {
                    background: glass.bgSubtle,
                    disabledBackground: 'rgba(255, 255, 255, 0.03)',
                    filledBackground: glass.bg,
                    filledHoverBackground: glass.bgHover,
                    filledFocusBackground: glass.bg,
                    borderColor: glass.border,
                    hoverBorderColor: glass.borderStrong,
                    focusBorderColor: palette.gold,
                    invalidBorderColor: palette.danger,
                    color: palette.text,
                    disabledColor: palette.textFaint,
                    placeholderColor: palette.textFaint,
                    invalidPlaceholderColor: palette.danger,
                    floatLabelColor: palette.textMuted,
                    floatLabelFocusColor: palette.gold,
                    floatLabelActiveColor: palette.textMuted,
                    floatLabelInvalidColor: palette.danger,
                    iconColor: palette.textMuted,
                    shadow: 'none'
                },
                overlay: {
                    select: {
                        background: glass.bgStrong,
                        borderColor: glass.border,
                        color: palette.text
                    },
                    popover: {
                        background: glass.bgStrong,
                        borderColor: glass.border,
                        color: palette.text
                    },
                    modal: {
                        background: glass.bgStrong,
                        borderColor: glass.border,
                        color: palette.text
                    }
                },
                list: {
                    option: {
                        focusBackground: glass.bgHover,
                        selectedBackground: 'rgba(233, 201, 95, 0.16)',
                        selectedFocusBackground: 'rgba(233, 201, 95, 0.24)',
                        color: palette.text,
                        focusColor: '#FFFFFF',
                        selectedColor: palette.gold,
                        selectedFocusColor: palette.gold
                    }
                },
                mask: {
                    background: 'rgba(5, 6, 20, 0.55)',
                    color: palette.text
                }
            }
        }
    },
    components: {
        card: {
            root: { borderRadius: '14px', shadow: 'none' },
            body: { padding: '12px' }
        },
        dialog: {
            root: { borderRadius: '20px' },
            footer: { padding: '16px 22px' }
        },
        button: {
            root: { borderRadius: '999px' }
        }
    }
});
