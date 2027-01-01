// A year of public GitHub activity, grouped by week.
import type { Activity } from './types.ts';

const QUERY = 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}}}';

export function parse(json: any): Activity {
  const c = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!c?.weeks?.length) throw new Error(`GitHub returned no contribution data: ${JSON.stringify(json?.errors ?? json).slice(0, 300)}`);
  return { total: c.totalContributions, weeks: c.weeks.map((w: any) => w.contributionDays.reduce((n: number, d: any) => n + d.contributionCount, 0)) };
}

export async function activity(login: string, token: string): Promise<Activity> {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return parse(await res.json());
}
