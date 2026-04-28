(function () {
  "use strict";
  var e = React.createElement;
  var useState = React.useState;
  var useEffect = React.useEffect;

  var MAX = 200;
  var HARD_CAP = MAX + 1;

  function jsonRequest(method, url, body) {
    var opts = { method: method, headers: { "Content-Type": "application/json" } };
    if (body !== undefined) opts.body = JSON.stringify(body);
    return fetch(url, opts);
  }

  function NewTaskForm(props) {
    var ts = useState("");
    var title = ts[0];
    var setTitle = ts[1];
    var ss = useState(false);
    var submitting = ss[0];
    var setSubmitting = ss[1];
    var es = useState("");
    var error = es[0];
    var setError = es[1];

    function onChange(ev) {
      var v = ev.target.value;
      if (v.length > HARD_CAP) v = v.slice(0, HARD_CAP);
      setTitle(v);
    }

    function onAdd() {
      setSubmitting(true);
      setError("");
      jsonRequest("POST", "/api/tasks/", { title: title, done: false }).then(function (r) {
        return r.json().then(function (data) {
          if (r.ok) {
            props.onCreated(data);
            setTitle("");
          } else {
            var titleErr = (data && data.title) || [];
            setError(titleErr[0] || "Error");
          }
          setSubmitting(false);
        });
      });
    }

    var warning = title.length > MAX ? "Max 200 characters" : "";

    return e(
      "div",
      null,
      e("input", {
        type: "text",
        "aria-label": "New task title",
        value: title,
        onChange: onChange,
      }),
      e(
        "button",
        { onClick: onAdd, disabled: submitting },
        submitting ? "Adding…" : "Add"
      ),
      warning ? e("p", null, warning) : null,
      error ? e("p", null, error) : null
    );
  }

  function TaskItem(props) {
    var t = props.task;
    function toggleDone() {
      jsonRequest("PATCH", "/api/tasks/" + t.id + "/", { done: !t.done })
        .then(function (r) { return r.json(); })
        .then(function (updated) { props.onUpdated(updated); });
    }
    return e(
      "li",
      null,
      e(
        "label",
        null,
        t.title,
        e("input", {
          type: "checkbox",
          checked: t.done,
          onChange: toggleDone,
        })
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

    function onCreated(task) {
      setTasks(function (prev) { return prev.concat([task]); });
    }

    function onUpdated(task) {
      setTasks(function (prev) {
        return prev.map(function (t) { return t.id === task.id ? task : t; });
      });
    }

    if (loading) return null;

    return e(
      React.Fragment,
      null,
      e(NewTaskForm, { onCreated: onCreated }),
      tasks.length === 0
        ? e("p", null, "No tasks yet")
        : e(
            "ul",
            null,
            tasks.map(function (t) {
              return e(TaskItem, { key: t.id, task: t, onUpdated: onUpdated });
            })
          )
    );
  }

  ReactDOM.createRoot(document.getElementById("root")).render(e(App));
})();
