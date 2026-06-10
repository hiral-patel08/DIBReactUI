import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchUserTasks } from "@/api/taskService";

/**
 * Shared hook for all task list pages.
 */
export function useTaskList() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [filter, setFilter] = useState("unassigned-group-tasks");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const authUser = JSON.parse(localStorage.getItem("authenticatedUser"));
    const groups = JSON.parse(localStorage.getItem("userGroups"));
    const groupId = groups?.[0]?.id;

    if (authUser?.username) setUsername(authUser.username);
    if (!authUser?.username) return;

    const loadTasks = async () => {
      try {
        setLoading(true);
        const response = await fetchUserTasks(authUser.username, [groupId], filter, 0, 100);
        const raw = response.data?.taskInstances || [];

        const mapped = raw.map((task) => {
          const vars = {};
          (task.processVariables || []).forEach((v) => { vars[v.name] = v.value; });
          const score = vars.credit_score || 650;

          return {
            ...task,
            processVariables: vars,
            ref: vars.referenceId,
            customer: vars.full_name || vars.fullname || "N/A",
            product: vars.product_name || "-",
            segment: vars.product_type || "-",
            amount: vars.cost_price || 0,
            timeInQueue: task.timeInQueue || "-",
            stage: task.name,
            score,
            scoreColor:
              score >= 700 ? "var(--green)" : score >= 600 ? "var(--amber)" : "var(--red)",
            grade: score >= 700 ? "A" : score >= 600 ? "B" : "C",
            dscr:
              vars.net_monthly_income && vars.existing_obligations
                ? (vars.net_monthly_income / vars.existing_obligations).toFixed(2) + "x"
                : "-",
            ltv:
              vars.financing_amount && vars.estimated_market_value
                ? Math.round((vars.financing_amount / vars.estimated_market_value) * 100) + "%"
                : "-",
            analyst: task.assignee || "Unassigned",
            status: task.endTime ? "Completed" : task.assignee ? "Active" : "Ready to Pickup",
          };
        });

        setTasks(mapped);
      } catch (err) {
        console.error("Error loading tasks", err);
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
    const interval = setInterval(loadTasks, 30000);
    return () => clearInterval(interval);
  }, [filter, username]);

  const filteredTasks = tasks.filter((t) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      t.ref?.toLowerCase().includes(term) ||
      t.customer?.toLowerCase().includes(term)
    );
  });

  return { navigate, filter, setFilter, tasks, filteredTasks, loading, searchTerm, setSearchTerm };
}
