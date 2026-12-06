import {
  Hammer,
  Ruler,
  Zap,
  Wrench,
  PaintRoller,
  Flame,
  HardHat,
  Armchair,
  Briefcase,
} from "lucide-react";

export function TradeIcon({
  trade,
  className = "h-5 w-5",
}: {
  trade: string;
  className?: string;
}) {
  switch (trade.toLowerCase()) {
    case "mason":
      return <Hammer className={className} />;
    case "carpenter":
      return <Ruler className={className} />;
    case "electrician":
      return <Zap className={className} />;
    case "plumber":
      return <Wrench className={className} />;
    case "painter":
      return <PaintRoller className={className} />;
    case "welder":
      return <Flame className={className} />;
    case "labourer":
      return <HardHat className={className} />;
    case "furniture craftsman":
      return <Armchair className={className} />;
    default:
      return <Briefcase className={className} />;
  }
}

