import { Link, useMatches } from "@tanstack/react-router";
import React from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../ui/breadcrumb";
export default function Breadcrumbs() {
  const matches = useMatches();

  const breadcrumbItems = matches
    .filter(
      (match) => match.loaderData?.crumb || match.loaderData?.crumbComponent
    )
    .map(({ pathname, loaderData }) => ({
      href: pathname,
      label: loaderData?.crumb,
      crumbComponent: loaderData?.crumbComponent,
    }));

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {breadcrumbItems.map(({ href, label, crumbComponent }, index) => {
          const isLast = index === breadcrumbItems.length - 1;
          if (isLast) {
            return crumbComponent ? (
              <React.Fragment key={`breadcrum-item-${index.toString()}`}>
                {crumbComponent}
              </React.Fragment>
            ) : (
              <BreadcrumbPage key={`breadcrum-item-${index.toString()}`}>
                {label}
              </BreadcrumbPage>
            );
          }
          return (
            <React.Fragment key={`breadcrum-item-${index.toString()}`}>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link to={href}>{label}</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
