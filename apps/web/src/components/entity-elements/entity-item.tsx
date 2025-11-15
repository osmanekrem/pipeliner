import { Link } from "@tanstack/react-router";
import { EllipsisVerticalIcon, TrashIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "../ui/item";

type EntityItemProps = {
  href: string;
  title: string;
  subtitle?: React.ReactNode;
  image?: React.ReactNode;
  actions?: React.ReactNode;
  onRemove?: () => void;
  isRemoving?: boolean;
  className?: string;
};

export default function EntityItem({
  href,
  title,
  subtitle,
  image,
  actions,
  onRemove,
  isRemoving,
  className,
}: EntityItemProps) {
  const handleRemove = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isRemoving) {
      return;
    }
    if (onRemove) {
      await onRemove();
    }
  };

  return (
    <Link
      className={cn(className, isRemoving && "cursor-not-allowed opacity-50")}
      to={href}
    >
      <Item
        className="flex items-center hover:bg-accent/50"
        size="default"
        variant="outline"
      >
        <ItemMedia> {image} </ItemMedia>
        <ItemContent>
          <ItemTitle> {title} </ItemTitle>
          {subtitle && <ItemDescription> {subtitle} </ItemDescription>}
        </ItemContent>
        {(actions || onRemove) && (
          <ItemActions>
            {" "}
            {actions}{" "}
            {onRemove && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    onClick={(e) => e.stopPropagation()}
                    size="icon"
                    variant="ghost"
                  >
                    <EllipsisVerticalIcon className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DropdownMenuItem
                    onClick={handleRemove}
                    variant="destructive"
                  >
                    <TrashIcon className="size-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}{" "}
          </ItemActions>
        )}
      </Item>
    </Link>
  );
}
