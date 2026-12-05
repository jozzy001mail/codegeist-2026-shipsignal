import ForgeUI, {
  render,
  Fragment,
  Text,
  IssuePanel,
  useProductContext,
  useState,
  Heading,
  SectionMessage,
  Table,
  Head,
  Row,
  Cell,
  StatusLozenge,
  Button,
} from "@forge/ui";
import api, { route } from "@forge/api";

// --- Data fetching -------------------------------------------------------
// Reads the current issue and its linked issues via the Jira REST API,
// acting as the viewing user. No LLM calls anywhere in this app.

async function fetchIssue(issueKey) {
  const res = await api
    .asUser()
    .requestJira(
      route`/rest/api/3/issue/${issueKey}?fields=summary,status,assignee,issuelinks,comment`
    );
  return await res.json();
}

// --- Readiness checklist -------------------------------------------------
// Computed purely from live issue data: no blockers open, a reviewer decision
// recorded, and the issue in a shippable status.

function computeReadiness(issue) {
  const links = issue.fields.issuelinks || [];
  const blockers = links.filter(
    (l) => l.type && l.type.name === "Blocks" && l.outwardIssue
  );
  const openBlockers = blockers.filter(
    (b) =>
      b.outwardIssue.fields.status.statusCategory.key !== "done"
  );
  const comments = (issue.fields.comment && issue.fields.comment.comments) || [];
  const hasDecision = comments.some((c) =>
    /approve|approved|ship|go ahead|lgtm/i.test(c.body?.content?.[0]?.content?.[0]?.text || "")
  );
  const statusDone =
    issue.fields.status.statusCategory.key === "done" ||
    /done|ready|shippable/i.test(issue.fields.status.name);

  return [
    { label: "No open blockers", done: openBlockers.length === 0 },
    { label: "Reviewer decision recorded", done: hasDecision },
    { label: "Issue in a shippable status", done: statusDone },
    {
      label: "Assignee set",
      done: Boolean(issue.fields.assignee),
    },
  ];
}

// --- UI ------------------------------------------------------------------

const App = () => {
  const context = useProductContext();
  const issueKey = context.platformContext.issueKey;
  const [issue, setIssue] = useState(async () => await fetchIssue(issueKey));

  if (!issue) {
    return (
      <IssuePanel>
        <Text>Loading ShipSignal…</Text>
      </IssuePanel>
    );
  }

  const links = issue.fields.issuelinks || [];
  const blockers = links.filter(
    (l) => l.type && l.type.name === "Blocks" && l.outwardIssue
  );
  const linked = links
    .map((l) => l.outwardIssue || l.inwardIssue)
    .filter(Boolean);
  const checklist = computeReadiness(issue);
  const allReady = checklist.every((c) => c.done);
  const comments = (issue.fields.comment && issue.fields.comment.comments) || [];
  const recentComments = comments.slice(-3).reverse();

  return (
    <IssuePanel>
      <Fragment>
        <Heading size="medium">ShipSignal — ready to ship?</Heading>
        <Text>
          {issue.key}: {issue.fields.summary}
        </Text>
        <StatusLozenge text={issue.fields.status.name} appearance="inprogress" />

        <SectionMessage
          title={allReady ? "Ready to ship" : "Not ready yet"}
          appearance={allReady ? "confirmation" : "warning"}
        >
          <Text>
            {allReady
              ? "No open blockers, a decision is recorded, and the issue is in a shippable state."
              : "Check the blockers and checklist below before shipping."}
          </Text>
        </SectionMessage>

        <Heading size="small">Readiness checklist</Heading>
        <Table>
          <Head>
            <Cell>
              <Text>Check</Text>
            </Cell>
            <Cell>
              <Text>State</Text>
            </Cell>
          </Head>
          {checklist.map((c) => (
            <Row>
              <Cell>
                <Text>{c.label}</Text>
              </Cell>
              <Cell>
                <Text>{c.done ? "✅ Done" : "❌ Open"}</Text>
              </Cell>
            </Row>
          ))}
        </Table>

        <Heading size="small">
          Blocked by ({blockers.length})
        </Heading>
        {blockers.length === 0 ? (
          <Text>No blockers.</Text>
        ) : (
          <Table>
            <Head>
              <Cell>
                <Text>Blocker</Text>
              </Cell>
              <Cell>
                <Text>Status</Text>
              </Cell>
              <Cell>
                <Text>Assignee</Text>
              </Cell>
            </Head>
            {blockers.map((b) => (
              <Row>
                <Cell>
                  <Text>{b.outwardIssue.key}</Text>
                </Cell>
                <Cell>
                  <Text>{b.outwardIssue.fields.status.name}</Text>
                </Cell>
                <Cell>
                  <Text>
                    {(b.outwardIssue.fields.assignee &&
                      b.outwardIssue.fields.assignee.displayName) ||
                      "Unassigned"}
                  </Text>
                </Cell>
              </Row>
            ))}
          </Table>
        )}

        <Heading size="small">
          Linked issues ({linked.length})
        </Heading>
        {linked.length === 0 ? (
          <Text>No linked issues.</Text>
        ) : (
          linked.map((li) => (
            <Text>
              {li.key} — {li.fields.summary} ({li.fields.status.name})
            </Text>
          ))
        )}

        <Heading size="small">Who decided what (latest comments)</Heading>
        {recentComments.length === 0 ? (
          <Text>No comments yet.</Text>
        ) : (
          recentComments.map((c) => (
            <Text>
              {c.author.displayName}:{" "}
              {(c.body?.content?.[0]?.content?.[0]?.text || "").slice(0, 120)}
            </Text>
          ))
        )}

        <Button
          text="Refresh"
          onClick={async () => {
            const fresh = await fetchIssue(issueKey);
            setIssue(fresh);
          }}
        />
      </Fragment>
    </IssuePanel>
  );
};

export const run = render(<App />);
