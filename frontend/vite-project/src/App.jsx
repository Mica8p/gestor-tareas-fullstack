import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

//Definimos la URL bade de nuestra API
const API_URL = 'http://localhost:5000/api/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  //1. OBTENER Tareas (read)
  //useEffect se ejecuta cuando el componente se carga por primera vez
  useEffect(() => {
    axios.get(API_URL)
    .then(response => {
      setTasks(response.data.tasks);
    })
    .catch(error => console.error("Error al obtener tareas: ", error));
  }, []); // el array vacío [] significa que solo se ejecuta una vez

  //2. CREAR Tarea (Create)
  const hadleAddTask = (e) => {
    e.preventDefault(); //Evita que el formulario regargue la página
    if(!newTaskTitle.trim()) return; // No agregar tareas vacias

  axios.post(API_URL, { title: newTaskTitle })
  .then(response => {
    //agregamos la nueva tarea al inicio de la lista(opcional)
    setTasks([response.data, ...tasks]);
    setNewTaskTitle(''); // Limpiamos el input
  })
  .catch(error => console.error("Error al crear tarea: ", error));

  };

  //3. ACTUALIZAR Tarea (Update)
  const handleToggleComplete = (task) => {
    const newCompletedStatus = !task.completed;

    axios.put(`${API_URL}/${task.id}`, { completed: newCompletedStatus })
    .then(() => {
      //Actualizamos el estado localmente
      setTasks(tasks.map(t =>
        t.id === task.id ? { ...t, completed: newCompletedStatus } : t
      ))
    })
    .catch(error => console.error("Error al actualizar tarea: ", error));
  };

  //4. BORRAR Tarea (Delete)
  const handleDeleteTasks = (id) => {
    axios.delete(`${API_URL}/${id}`)
    .then(() => {
      //Filtramos la tarea eliminida del estado local
      setTasks(tasks.filter(t => t.id !== id));
    })
    .catch(error => console.error("Error al borrar tarea: ", error));
  };

  return(
    <div className='App'>
      <h1>Gestor de tareas</h1>

      {/*Formulario para crear tareas*/}
      <form onSubmit={hadleAddTask}>
        <input
        type="text"
        value={newTaskTitle}
        onChange={(e) => setNewTaskTitle(e.target.value)}
        placeholder='¿Qué necesitas hacer?'
        />
        <button type='submit'>Agregar</button>
      </form>

      {/* Lista de tareas */}
      <ul className='task-list'>
        {tasks.map(tasks => (
          <li key={tasks.id} className={tasks.completed ? 'completed' : ''}>
            <span onClick={() => handleToggleComplete(tasks)}>
              {tasks.title}
            </span>
            <button onClick={() => handleDeleteTasks(tasks.id)}>Borrar</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
