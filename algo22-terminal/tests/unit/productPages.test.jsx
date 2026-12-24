/**
 * The product pages make claims about the platform. These tests hold the ones that can drift to the
 * backend file that decides them.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { cleanup, render, screen } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';

import { publishedArticles } from '../../scripts/lib/publishedArticles.mjs';
import AboutPage from '../../src/components/features/AboutPage';
import AutomatedTradingPage from '../../src/components/features/AutomatedTradingPage';
import ExchangesPage from '../../src/components/features/ExchangesPage';
import PaperTradingPage from '../../src/components/features/PaperTradingPage';
import RiskManagementPage from '../../src/components/features/RiskManagementPage';
import SecurityPage from '../../src/components/features/SecurityPage';
import StrategyBuilderPage from '../../src/components/features/StrategyBuilderPage';
import TradingViewPage from '../../src/components/features/TradingViewPage';
import { EXCHANGES } from '../../src/components/features/exchangeFacts';
import { SITEMAP_PAGES, canonicalPathFor } from '../../src/seo/canonical.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const backend = (file) => fs.readFileSync(path.join(ROOT, '../backend_app', file), 'utf-8');

const PAGES = {
  '/features/strategy-builder': StrategyBuilderPage,
  '/features/paper-trading': PaperTradingPage,
  '/features/automated-trading': AutomatedTradingPage,
  '/features/risk-management': RiskManagementPage,
  '/integrations/exchanges': ExchangesPage,
  '/integrations/tradingview': TradingViewPage,
  '/security': SecurityPage,
  '/about': AboutPage,
};

const mount = (Page) => render(<MemoryRouter><Page /></MemoryRouter>);

afterEach(cleanup);

describe.each(Object.entries(PAGES))('%s', (route, Page) => {
  it('has one h1 and is advertised', () => {
    mount(Page);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(SITEMAP_PAGES.map((page) => page.path)).toContain(route);
  });

  it('links only to pages that exist', () => {
    const { container } = mount(Page);
    const targets = [...container.querySelectorAll('main a[href^="/"]')].map((a) => a.getAttribute('href'));
    expect(targets.length).toBeGreaterThan(0);
    for (const target of targets) expect(canonicalPathFor(target), target).not.toBeNull();
  });

  it('claims no certification, rating, customer count or return', () => {
    const { container } = mount(Page);
    const text = container.querySelector('main').textContent;
    expect(text).not.toMatch(/SOC ?2|ISO ?27001|bank-grade|military-grade|guaranteed|risk-free|trusted by/i);
    expect(text).not.toMatch(/\d[\d,.]*\+? (users|traders|customers)/i);
  });
});

describe('exchange facts', () => {
  it('lists the exchanges orders can be routed to, no more and no fewer', () => {
    const list = backend('backend/exchange_executor.py').match(/^ {4}SUPPORTED_EXCHANGES = \[([^\]]*)\]/m)[1];
    const routed = [...list.matchAll(/"([a-z]+)"/g)].map((match) => match[1]);
    expect(EXCHANGES.map((exchange) => exchange.id).sort()).toEqual(routed.sort());
  });

  it('says a test environment exists only where the registry does', () => {
    const records = backend('core/exchange_certification.py').split('exchange_id="').slice(1);
    for (const { id, practice } of EXCHANGES) {
      const record = records.find((text) => text.startsWith(`${id}"`));
      expect(/^\s*sandbox=(True|False)/m.exec(record)[1] === 'True', id).toBe(practice);
    }
  });

  it('says withdrawal rights are checked only where there is a parser for the answer', () => {
    const source = backend('backend/exchange_key_permissions.py');
    const parsed = [...source.matchAll(/^def parse_([a-z]+)\(/gm)].map((match) => match[1]);
    expect(EXCHANGES.filter((e) => e.withdrawalCheck).map((e) => e.id).sort()).toEqual(parsed.sort());
  });

  it('tells the reader to check the exchanges we cannot', () => {
    mount(SecurityPage);
    expect(screen.getByText('Check this yourself for Coinbase, Kraken, and KuCoin.')).toBeTruthy();
  });

  it.each([['/security', SecurityPage], ['/integrations/exchanges', ExchangesPage]])(
    '%s says a key can be saved when the check fails',
    (_route, Page) => {
      const { container } = mount(Page);
      expect(container.textContent).toMatch(/does not answer (that|the permission) check, the key may still be saved/);
    },
  );

  it('keeps live trading a separate step that uses real funds', () => {
    const { container } = mount(ExchangesPage);
    expect(container.textContent).toContain('Going live needs a plan that includes it');
    expect(container.textContent).toContain('Live orders use real funds.');
    expect(container.textContent).toContain('No exchange has completed our production certification.');
  });
});

describe('paper trading facts', () => {
  it('quotes the simulator defaults', () => {
    const source = backend('backend/paper/paper_simulator.py');
    const rate = (name) => Number(new RegExp(`^DEFAULT_${name}_RATE = Decimal\\("([\\d.]+)"\\)`, 'm').exec(source)[1]);
    const percent = (value) => `${Number((value * 100).toFixed(4))}%`;
    const { container } = mount(PaperTradingPage);
    expect(container.textContent).toContain(`a ${percent(rate('FEE'))} fee`);
    expect(container.textContent).toContain(`${percent(rate('SLIPPAGE'))} slippage`);
    expect(container.textContent).toContain(`at most ${percent(rate('PARTICIPATION'))} of it`);
  });
});

describe('TradingView facts', () => {
  const source = backend('backend/tradingview.py');
  const constant = (name) => Number(new RegExp(`^${name} = (\\d+)`, 'm').exec(source)[1]);
  const text = () => mount(TradingViewPage).container.textContent;

  it('quotes the limits the receiver applies', () => {
    const page = text();
    expect(page).toContain(`more than ${constant('MAX_ALERT_AGE_SECONDS')} seconds`);
    expect(page).toContain(`within ${constant('SEEN_TTL_SECONDS') / 3600} hours`);
    expect(page).toContain(`(${constant('DEFAULT_ENTRY_PCT')}% unless`);
  });

  it('shows a message the receiver accepts, and says sell closes the position', () => {
    const { container } = mount(TradingViewPage);
    const message = JSON.parse(container.querySelector('pre').textContent);
    expect(Object.keys(message).sort()).toEqual(['action', 'id', 'symbol']);
    for (const [word, decision] of [['buy', 'BUY'], ['sell', 'CLOSE'], ['exit', 'CLOSE']]) {
      expect(source).toContain(`"${word}": "${decision}"`);
    }
    expect(container.textContent).toContain('closes the whole position');
  });

  it('claims no link with TradingView', () => {
    expect(text()).toContain('not affiliated with or endorsed by TradingView');
  });
});

describe('automated trading facts', () => {
  const text = () => mount(AutomatedTradingPage).container.textContent;

  it('says which blocks cannot place orders, for as long as that is so', () => {
    expect(backend('backend/deployment_runtime.py')).toMatch(/^EXECUTABLE_ORDER_TYPES = \("market",\)$/m);
    expect(text()).toContain('Stop, take-profit and limit blocks do not place orders yet.');
  });

  it('quotes the error limit', () => {
    const limit = /getenv\("MAX_RECONNECT_ATTEMPTS", (\d+)\)/.exec(backend('backend/master_executor.py'))[1];
    expect(text()).toContain(`After ${limit} errors in one run`);
  });

  it('says no control closes a position', () => {
    expect(text()).toContain('None of these closes your position.');
  });

  it('describes live access as production grants it: by plan, not account by account', () => {
    const deploy = fs.readFileSync(path.join(ROOT, '../scripts/ecs_deploy_and_diagnose.py'), 'utf-8');
    expect(deploy).toContain('"VYOMQUANT_LIVE_TENANT_ALLOWLIST": "*"');
    expect(deploy).toContain('"RESUME_LIVE_DEPLOYMENTS": "true"');
    for (const Page of Object.values(PAGES)) {
      const { container, unmount } = mount(Page);
      expect(container.querySelector('main').textContent).not.toMatch(/enabled? (by us|per account|for each account)/i);
      unmount();
    }
  });
});

describe('risk management facts', () => {
  const text = () => mount(RiskManagementPage).container.textContent;

  it('quotes the paper guards, and says they are paper only', () => {
    const paper = backend('backend/paper_trading_service.py');
    const number = (file, pattern) => Number(pattern.exec(file)[1]);
    const page = text();
    const drawdown = number(backend('core/risk_manager.py'), /^ {4}max_drawdown: float = ([\d.]+)/m);
    expect(page).toContain(`more than ${drawdown * 100}% below its peak`);
    expect(page).toContain(`after ${number(paper, /^CONSECUTIVE_LOSS_LIMIT = (\d+)/m)} losing trades`);
    expect(page).toContain(`more than ${number(paper, /^CAPITAL_UTILIZATION_LIMIT_PCT = ([\d.]+)/m) * 100}% of the paper`);
    expect(page).toContain('They do not protect a live account');
  });

  it('names every portfolio limit there is', () => {
    const fields = backend('backend/portfolio_risk.py').match(/^LIMIT_FIELDS[^(]*\(([^)]*)\)/m)[1].match(/"\w+"/g);
    expect(fields).toEqual(['"max_total_exposure_usd"', '"max_daily_loss_usd"', '"max_asset_concentration_pct"']);
  });

  it('says the emergency stop blocks exits and closes nothing', () => {
    expect(text()).toContain('It does not close your positions, and it blocks exits too.');
  });
});

describe('strategy builder facts', () => {
  it('describes as many templates as there are', () => {
    const templates = backend('backend/strategy_templates.py').match(/^ {8}name="/gm);
    expect(templates).toHaveLength(3);
  });
});

describe('llms.txt', () => {
  it('is in step with the route table and names no private path', () => {
    execFileSync('node', ['scripts/generate-llms.mjs', '--check'], { cwd: ROOT });
    const text = fs.readFileSync(path.join(ROOT, 'public/llms.txt'), 'utf-8');
    for (const { url } of SITEMAP_PAGES.slice(1)) expect(text).toContain(`(${url})`);
    expect(text).not.toMatch(/\/(app|admin|api|auth|signin)\b/);
    // An article is listed, the blog index and drafts are not.
    const listed = [...text.matchAll(/\/blog\/([a-z0-9-]+)/g)].map((m) => m[1]);
    expect(listed.sort()).toEqual(publishedArticles().articles.map((a) => a.slug).sort());
  });
});
