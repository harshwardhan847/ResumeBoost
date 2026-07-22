/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as actions_analyze from "../actions/analyze.js";
import type * as actions_optimizePipeline from "../actions/optimizePipeline.js";
import type * as actions_razorpay from "../actions/razorpay.js";
import type * as analyses from "../analyses.js";
import type * as anonymous from "../anonymous.js";
import type * as credits from "../credits.js";
import type * as generatedContent from "../generatedContent.js";
import type * as http from "../http.js";
import type * as orders from "../orders.js";
import type * as resumes from "../resumes.js";
import type * as uploads from "../uploads.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "actions/analyze": typeof actions_analyze;
  "actions/optimizePipeline": typeof actions_optimizePipeline;
  "actions/razorpay": typeof actions_razorpay;
  analyses: typeof analyses;
  anonymous: typeof anonymous;
  credits: typeof credits;
  generatedContent: typeof generatedContent;
  http: typeof http;
  orders: typeof orders;
  resumes: typeof resumes;
  uploads: typeof uploads;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
