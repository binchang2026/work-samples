# AWS Extended Support fees that start in February and March 2027

Nothing changes in your account, and the bill still goes up. Three common versions leave standard support in the next three months:

| You run | Standard support ends | Added from | What is added |
|---|---|---|---|
| ElastiCache, Redis OSS 6 | 31 January 2027 | **1 February 2027** | 80% of the on-demand node price, for every node |
| RDS or Aurora, PostgreSQL 14 | 28 February 2027 | **1 March 2027** | $0.10 per vCPU-hour |
| EKS, Kubernetes 1.35 | 27 March 2027 | **27 March 2027** | $0.50 per cluster-hour, on top of $0.10 |

PostgreSQL 12 already pays. On 1 March 2027 its rate doubles, from $0.10 to $0.20 per vCPU-hour.

The $0.10 is the rate in US East (Ohio), the same for RDS and Aurora. Other regions can differ, so look yours up on the price pages below. Read replicas and standby copies pay too. Aurora Serverless pays per capacity unit instead. Dates and prices were read there on 29 December 2026.

## What that is per month

730 hours, before tax:

| Example | Added per month |
|---|---:|
| One `cache.m5.large` node, Redis OSS 6, Ohio ($0.156 an hour) | $91 |
| The same cache with two replicas, 3 nodes | $273 |
| `db.m5.xlarge`, PostgreSQL 14, one zone (4 vCPUs) | $292 |
| The same database, Multi-AZ (8 vCPUs, the standby pays too) | $584 |
| One EKS cluster on 1.35 | $365 |

Reserved nodes do not lower the Redis fee. It is calculated from the on-demand price.

## Find them in every region

Paste this into AWS CloudShell. It only reads. Your user needs permission to list ElastiCache, RDS and EKS.

```bash
for r in $(aws ec2 describe-regions --query "Regions[].RegionName" --output text); do
  aws elasticache describe-cache-clusters --region $r --output text --query "CacheClusters[?Engine=='redis' && starts_with(EngineVersion,'6')].['$r','Redis 6',CacheClusterId,CacheNodeType,to_string(NumCacheNodes)]"
  aws rds describe-db-instances --region $r --output text --query "DBInstances[?contains(Engine,'postgres') && (starts_with(EngineVersion,'14') || starts_with(EngineVersion,'12'))].['$r',join(' ',[Engine,EngineVersion]),DBInstanceIdentifier,DBInstanceClass,MultiAZ && 'Multi-AZ' || 'Single-AZ']"
  for c in $(aws eks list-clusters --region $r --query "clusters[]" --output text); do
    aws eks describe-cluster --region $r --name $c --output text --query "cluster.[version=='1.35' && '$r' || 'no', join(' ',['EKS',version]), name]" | grep -v "^no"
  done
done
```

One line per machine: region, version, name, size. No lines, no fee from this list. The forgotten cache in a second region is the one to look for.

The script was tried against a simulated AWS account with 12 machines in two regions. It listed the 6 that will pay more and left out Redis 5 and 7, Memcached, MySQL, PostgreSQL 16 and Kubernetes 1.36. I have not run it in a real account.

## Which way out

- **Redis OSS 6:** Valkey ends the fee, and AWS prices its nodes 20% lower than Redis OSS. Redis OSS 7 ends the fee too, at the old price.
- **PostgreSQL 14:** go to 16 or later. Version 15 has the same problem on 1 March 2028.
- **Kubernetes 1.35:** 1.36 is covered until 2 August 2027, 1.37 until 1 December 2027.

You can switch Extended Support off for a database. Read this first: past the end date, AWS then upgrades it to a newer major version by itself, and that can start at once.

Try the upgrade on a restored copy before the real one.

## Already paying?

In Cost Explorer, group by usage type and search for `ExtendedSupport`. These are the lines to look for:

- `ExtendedSupport:Yr1-Yr2:PostgreSQL13`, `ExtendedSupport:Yr3:MySQL5.7`: databases
- `AmazonEKS-Hours:extendedSupport`: clusters

MySQL 8.0 on RDS has been paying since 1 August 2026, PostgreSQL 13 since 1 March 2026, Redis OSS 4 and 5 since 1 February 2026.

## Want someone to read the bill?

I read one billing file, no login, and show the line behind every saving: old-version fees, disks, idle addresses, load balancers with no traffic. The fees that are still to come go on their own sheet. [Open the finished Excel report](https://binchang2026.github.io/work-samples/aws-bill-audit-sample.xlsx) of a made-up company, or [look at it in the browser](https://binchang2026.github.io/work-samples/sample.html). From $45. If the saving it proves for a year is less than three times the price, you get your money back.

![First page of a sample AWS bill audit: 1,416 dollars a month proven by the bill, with the cause, the number of lines and what to change](aws-bill-audit-report.png)

Not sure it fits? **[Leave me a message](https://binchang2026.github.io/work-samples/?s=gh)**, asking is free.

To be plain about it: the program was tested on made-up bills in the AWS export formats and on a public sample bill. No customer's bill has gone through it yet.

## AWS pages

- [ElastiCache versions and dates](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/extended-support-versions.html), [charges](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/extended-support-charges.html), [prices](https://aws.amazon.com/elasticache/pricing/)
- [RDS for PostgreSQL dates](https://docs.aws.amazon.com/AmazonRDS/latest/PostgreSQLReleaseNotes/postgresql-release-calendar.html), [Aurora PostgreSQL dates](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraPostgreSQLReleaseNotes/aurorapostgresql-release-calendar.html), [charges](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/extended-support-charges.html), [RDS prices](https://aws.amazon.com/rds/postgresql/pricing/), [Aurora prices](https://aws.amazon.com/rds/aurora/pricing/)
- [EKS dates](https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html), [prices](https://aws.amazon.com/eks/pricing/)

Bin Chang. Written and tested with an AI tool, on 29 December 2026.
