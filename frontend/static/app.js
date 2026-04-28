(function () {
  "use strict";
  var e = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;

  function TaskItem(props) {
    var t = props.task;
    return e(
      "li",
      null,
      e(
        "label",
        null,
        t.title,
        e("input", { type: "checkbox", defaultChecked: t.done })
      )
    );
  }

  function App() {
    var ts = useState([]);
    var tasks = ts[0];
    var setTasks = ts[1];
    var ls = useState(true);
    var loading = ls[0];
    var setLoading = ls[1];

    useEffect(function () {
      fetch("/api/tasks/")
        .then(function (r) { return r.json(); })
        .then(function (data) {
          setTasks(data);
          setLoading(false);
        });
    }, []);

    if (loading) return null;
    if (tasks.length === 0) return e("p", null, "No tasks yet");

    return e(
      "ul",
      null,
      tasks.map(function (t) {
        return e(TaskItem, { key: t.id, task: t });
      })
    );
  }

  ReactDOM.createRoot(document.getElementById("root")).render(e(App));
})();
