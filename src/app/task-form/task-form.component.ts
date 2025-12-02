import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { JsonPipe, NgIf, NgForOf, DatePipe } from '@angular/common';
import { TaskService, Task } from '../task.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [FormsModule, JsonPipe, NgIf, NgForOf, DatePipe],
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.css']
})
export class TaskFormComponent implements OnInit {

  task: Task = {
    title: '',
    description: '',
    status: '',
    dueDateTime: ''
  };

  createdTask?: Task;
  successMessage = '';
  errorMessage = '';
  formErrors: { [key: string]: string } = {};
  tasks: Task[] = [];

  constructor(private taskService: TaskService) {}

  ngOnInit() {
    this.loadTasks();
  }

  loadTasks() {
    this.taskService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks = tasks;
      },
      error: (err) => {
        console.error('Failed to load tasks:', err);
        this.errorMessage = 'Could not load tasks.';
      }
    });
  }

  submitTask(form?: any) {
    this.formErrors = {};
    this.successMessage = '';
    this.errorMessage = '';

    // Client-side required field validation
	
    if (!this.task.title || !this.task.status || !this.task.dueDateTime) {
      if (!this.task.title) this.formErrors['title'] = 'Title is required';
      if (!this.task.status) this.formErrors['status'] = 'Status is required';
      if (!this.task.dueDateTime) this.formErrors['dueDateTime'] = 'Due date/time is required';
      return;
    }
	

    this.taskService.createTask(this.task).subscribe({
      next: (result) => {
        this.createdTask = result;
        this.successMessage = 'Task created successfully!';
        this.loadTasks();

        setTimeout(() => {
          this.task = { title: '', description: '', status: '', dueDateTime: '' };
          if (form) form.resetForm();
        }, 50);
      },
      error: (err) => {
        console.error('Error creating task:', err);

        if (err.status === 400 && err.error) {
          this.formErrors = err.error; // backend validation errors
          this.errorMessage = 'Please fix the errors below.';
        } else {
          this.errorMessage = 'Failed to create task.';
        }
      }
    });
  }
}
