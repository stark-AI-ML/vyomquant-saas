#!/usr/bin/env node
/** Print the blog documents a build must contain, one per line. Nothing while nothing is published. */
import { blogRoutes, documentPathFor } from './lib/prerenderRoutes.mjs';

for (const { path } of blogRoutes()) console.log(documentPathFor(path));
