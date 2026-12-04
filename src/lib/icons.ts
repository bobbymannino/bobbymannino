import ThemeIconBase from "central-icons/IconAppearanceDarkMode";
import CalendarIconBase from "central-icons/IconCalendar1";
import CheckIconBase from "central-icons/IconCheckmark1";
import ChevronDownIconBase from "central-icons/IconChevronBottom";
import ChevronLeftIconBase from "central-icons/IconChevronLeft";
import ChevronRightIconBase from "central-icons/IconChevronRight";
import ChevronUpIconBase from "central-icons/IconChevronTop";
import ClockIconBase from "central-icons/IconClock";
import XIconBase from "central-icons/IconCrossMedium";
import EnvelopeIconBase from "central-icons/IconEmail1";
import EyeCrossedOutIconBase from "central-icons/IconEyeSlash";
import GithubIconBase from "central-icons/IconGithub";
import HeartIconBase from "central-icons/IconHeart";
import BeakerIconBase from "central-icons/IconLab";
import LinkedinIconBase from "central-icons/IconLinkedin";
import LoadingIconBase from "central-icons/IconLoader";
import SearchIconBase from "central-icons/IconMagnifyingGlass";
import MoonIconBase from "central-icons/IconMoon";
import PencilIconBase from "central-icons/IconPencil";
import RocketIconBase from "central-icons/IconRocket";
import CogIconBase from "central-icons/IconSettingsGear1";
import ShareIconBase from "central-icons/IconShareOs";
import DuplicateIconBase from "central-icons/IconSquareBehindSquare1";
import SunIconBase from "central-icons/IconSun";
import type { Component } from "svelte";
import type { SVGAttributes } from "svelte/elements";
import { render } from "svelte/server";

/**
 * central-icons spreads extra props (e.g. `class`) onto the `<svg>`, but its types only list its own
 * props, so widen them to every SVG attribute
 */
type Icon = Component<
  { size?: string | number; color?: string; ariaHidden?: boolean; ariaLabel?: string } & SVGAttributes<SVGSVGElement>
>;

export const ThemeIcon = ThemeIconBase as Icon;
export const CalendarIcon = CalendarIconBase as Icon;
export const CheckIcon = CheckIconBase as Icon;
export const ChevronDownIcon = ChevronDownIconBase as Icon;
export const ChevronLeftIcon = ChevronLeftIconBase as Icon;
export const ChevronRightIcon = ChevronRightIconBase as Icon;
export const ChevronUpIcon = ChevronUpIconBase as Icon;
export const PencilIcon = PencilIconBase as Icon;
export const ClockIcon = ClockIconBase as Icon;
export const XIcon = XIconBase as Icon;
export const EnvelopeIcon = EnvelopeIconBase as Icon;
export const EyeCrossedOutIcon = EyeCrossedOutIconBase as Icon;
export const GithubIcon = GithubIconBase as Icon;
export const HeartIcon = HeartIconBase as Icon;
export const BeakerIcon = BeakerIconBase as Icon;
export const LinkedinIcon = LinkedinIconBase as Icon;
export const SearchIcon = SearchIconBase as Icon;
export const MoonIcon = MoonIconBase as Icon;
export const RocketIcon = RocketIconBase as Icon;
export const CogIcon = CogIconBase as Icon;
export const ShareIcon = ShareIconBase as Icon;
export const DuplicateIcon = DuplicateIconBase as Icon;
export const SunIcon = SunIconBase as Icon;
export const LoadingIcon = LoadingIconBase as Icon;

/** Renders an icon component to an HTML string for non-component contexts. */
export function renderIcon(
  Icon: Component<Record<string, unknown>>,
  props: Record<string, unknown> = {
    class: "size-4",
  },
) {
  return render(Icon, { props }).body;
}
