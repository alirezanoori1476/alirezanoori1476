import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
const { username } = JSON.parse(readFileSync('profile/config.json'));
const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log('No GITHUB_TOKEN. Keeping the last snapshot.');
  process.exit(0);
}
const query = `query($login:String!, $cursor:String) {
  user(login:$login) {
    followers {totalCount}
    contributionsCollection {
      totalCommitContributions totalIssueContributions totalPullRequestContributions
      contributionCalendar { totalContributions weeks { contributionDays {date contributionCount contributionLevel} } }
    }
    repositories(first:50, after:$cursor, ownerAffiliations:[OWNER], privacy:PUBLIC) {
      totalCount pageInfo {hasNextPage endCursor}
      nodes {name isFork stargazerCount languages(first:40,orderBy:{field:SIZE,direction:DESC}){
        edges{size node{name}}
      }}
    }
  }
}`;
const repos = [];
let user, cursor = null;
do {
  const request = await fetch('https://api.github.com/graphql', {
    method:'POST', headers:{authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({query,variables:{login:username,cursor}}), signal:AbortSignal.timeout(30000)
  });
  if (!request.ok) throw Error('GitHub API '+request.status);
  const {data,errors}=await request.json();
  if (errors?.length) throw Error(errors.map(e=>e.message).join('; '));
  user = data.user;
  repos.push(...user.repositories.nodes);
  cursor = user.repositories.pageInfo.hasNextPage ? user.repositories.pageInfo.endCursor : null;
} while (cursor);
const lang = {};
for (const repo of repos) {
  if (repo.isFork || repo.name.toLowerCase()===username.toLowerCase()) continue;
  for (const {size,node} of repo.languages.edges) lang[node.name]=(lang[node.name]||0)+size;
}
const c = user.contributionsCollection, calendar=c.contributionCalendar;
const levels=['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'];
const days=calendar.weeks.flatMap(w=>w.contributionDays.map(d=>[d.date,d.contributionCount,levels.indexOf(d.contributionLevel)]));
if (days.length<360 || days.some(d=>d[2]<0)) throw Error('Incomplete contribution calendar');
const snapshot={
  stats:[c.totalCommitContributions,c.totalPullRequestContributions,c.totalIssueContributions,
    repos.reduce((sum,r)=>sum+r.stargazerCount,0),repos.length],
  followers:user.followers.totalCount,lang,days,total:calendar.totalContributions
};
mkdirSync('profile/data',{recursive:true});
writeFileSync('profile/data/github.json',JSON.stringify(snapshot));
console.log('Read '+days.length+' calendar days and '+repos.length+' public repositories.');
