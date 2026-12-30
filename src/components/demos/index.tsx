"use client";

import dynamic from "next/dynamic";

/**
 * Cada demonstração vira um arquivo à parte, baixado só pelas páginas que a mostram.
 * A divisão exige um componente de cliente: no servidor, `dynamic` não separa o código.
 */
export const BigODemo = dynamic(() => import("./big-o-demo").then((file) => file.BigODemo));
export const BinarySearchDemo = dynamic(() => import("./binary-search-demo").then((file) => file.BinarySearchDemo));
export const EventDemo = dynamic(() => import("./event-demo").then((file) => file.EventDemo));
export const RequestCycleDemo = dynamic(() => import("./request-cycle-demo").then((file) => file.RequestCycleDemo));
export const StageAdvisor = dynamic(() => import("./stage-advisor").then((file) => file.StageAdvisor));
export const BubbleSortDemo = dynamic(() => import("./sort-demo").then((file) => file.BubbleSortDemo));
export const SelectionSortDemo = dynamic(() => import("./sort-demo").then((file) => file.SelectionSortDemo));
export const InsertionSortDemo = dynamic(() => import("./sort-demo").then((file) => file.InsertionSortDemo));
export const ShellSortDemo = dynamic(() => import("./sort-demo").then((file) => file.ShellSortDemo));
export const MergeSortDemo = dynamic(() => import("./sort-demo").then((file) => file.MergeSortDemo));
export const QuickSortDemo = dynamic(() => import("./sort-demo").then((file) => file.QuickSortDemo));
export const FigurePlayer = dynamic(() => import("./figure-player").then((file) => file.FigurePlayer));
export const ScenePlayer = dynamic(() => import("./scene-player").then((file) => file.ScenePlayer));
