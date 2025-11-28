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

type MenuItem = {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: "default" | "destructive";
  disabled?: boolean;
};

type EntityItemProps = {
  href?: string;
  title: string;
  subtitle?: React.ReactNode;
  image?: React.ReactNode;
  actions?: MenuItem[];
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
  if (href) {
    return (
      <Link
        className={cn(className, isRemoving && "cursor-not-allowed opacity-50")}
        to={href ?? ""}
      >
        <EntityItemContent
          actions={actions}
          image={image}
          onRemove={onRemove}
          subtitle={subtitle}
          title={title}
        />
      </Link>
    );
  }

  return (
    <div
      className={cn(className, isRemoving && "cursor-not-allowed opacity-50")}
    >
      <EntityItemContent
        actions={actions}
        image={image}
        onRemove={onRemove}
        subtitle={subtitle}
        title={title}
      />
    </div>
  );
}

type EntityItemContentProps = {
  title: string;
  subtitle?: React.ReactNode;
  image?: React.ReactNode;
  actions?: MenuItem[];
  onRemove?: () => void;
  isRemoving?: boolean;
};

export const EntityItemContent = ({
  title,
  subtitle,
  image,
  actions,
  onRemove,
  isRemoving,
}: EntityItemContentProps) => {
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
              {actions?.map((action) => (
                <DropdownMenuItem
                  key={action.label}
                  onClick={action.onClick}
                  variant={action.variant}
                >
                  {action.icon}
                  {action.label}
                </DropdownMenuItem>
              ))}
              {onRemove && (
                <DropdownMenuItem onClick={handleRemove} variant="destructive">
                  <TrashIcon className="size-4" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </ItemActions>
      )}
    </Item>
  );
};
