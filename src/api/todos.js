const API_URL = "http://localhost:3000/todos";

// GET - Get all todos
export async function getTodos() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Failed to fetch todos");
  }

  return await response.json();
}

// POST - Create new todo
export async function createTodo(title) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userId: 1,
      title: title,
      completed: false,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to create todo");
  }

  return await response.json();
}

// PUT - Update todo
export async function updateTodo(id, updatedData) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      userId: updatedData.userId,
      title: updatedData.title,
      completed: updatedData.completed,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to update todo");
  }

  return await response.json();
}

// DELETE - Delete todo
export async function deleteTodo(id) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete todo");
  }

  return true;
}