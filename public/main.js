/**
 *  MADE BY XEMAH
 *  https://xemah.com
 * 
**/

function redirectTo(url) {

	window.location.href = url;

}

function findAncestor(el, sel) {

	if ((el.matches || el.matchesSelector).call(el, sel)) {
		return el;
	}

	while ((el = el.parentElement) && !((el.matches || el.matchesSelector).call(el, sel)));
	return el;

}

function addDynamicEventListener(type, elementSelector, callback) {

	wrapper.addEventListener(type, (event) => {
		const element = findAncestor(event.target, elementSelector);
		if (element) {
			callback(event, element);
		}
	});

}

function getCookie(cookieName) {

	let name = `${cookieName}=`;
	let decodedCookie = decodeURIComponent(document.cookie);
	let cookieArray = decodedCookie.split(';');

	for (let cookie of cookieArray) {
	
		while (cookie.charAt(0) === ' ') {
			cookie = cookie.substring(1);
		}

		if (cookie.indexOf(name) === 0) {
			return cookie.substring(name.length, cookie.length);
		}

	}

	return null;

}

function setCookie(cookieName, cookieValue, cookieExpiration = null) {

	if (cookieExpiration === null) {
		cookieExpiration = 3600 * 1000 * 24 * 365; // One year
	}

	let date = new Date();
	date.setTime(date.getTime() + cookieExpiration);
	document.cookie = `${cookieName} = ${cookieValue}; expires = ${date.toUTCString()}; path = /`;

}

async function makeRequest(options) {

	const action = options.action;
	const method = options.method;
	const body = JSON.stringify(options.body);

	let headers = { 'Content-Type': 'application/json' };
	headers = { ...headers, ...options.headers };

	if (options.token) {
		headers.authorization = 'Bearer ' + options.token;
	}

	let data = null;
	let error = null;

	try {
		let res;
		if (['GET', 'HEAD'].includes(method.toUpperCase())) {
			res = await fetch(action, { method, headers });
		} else {
			res = await fetch(action, { method, headers, body });
		}

		const resJson = await res.json();
		if (resJson.success) {
			data = resJson.data;
		} else {
			error = resJson.error;
		}
	} catch (err) {
		error = err;
	}

	return { data, error };

}

async function handleFormSubmit(name, callback) {

	const form = document.forms[name];
	if (!form) return;

	form.addEventListener('submit', async (event) => {
		event.preventDefault();

		const successMessageElement = document.querySelector('#success-message');
		if (successMessageElement) {
			successMessageElement.innerHTML = '';
		}

		const errorMessageElement = document.querySelector('#error-message');
		if (errorMessageElement) {
			errorMessageElement.innerHTML = '';
		}

		const formSubmitButton = form.querySelector('button[type="submit"]');
		if (formSubmitButton) {
			formSubmitButton.classList.add('disabled');
		}
		
		const formData = new FormData(form);

		const { data, error } = await makeRequest({
			action: form.action,
			method: form.method,
			body: Object.fromEntries(formData),
		});

		if (error && errorMessageElement) {
			errorMessageElement.innerHTML = error;
		}

		try {
			callback(data, error);
		} catch (err) { }

		if (formSubmitButton) {
			formSubmitButton.classList.remove('disabled');
		}
	});

}

handleFormSubmit('login', (data, error) => {
	if (data) {
		setCookie('authToken', data.token);
		redirectTo('/');
	}
});

handleFormSubmit('register', (data, error) => {
	if (data) {
		setCookie('authToken', data.token);
		redirectTo('/');
	}
});

handleFormSubmit('todo', (data, error) => {
	if (data) {
		const todo = data.todo;

		const todosElement = document.querySelector('#todos');
		if (todosElement) {
			const todoElement = `<div class="todos__item" id="todo-item-${todo._id}" data-id="${todo._id}" data-done="${todo.isDone}">
				<div class="todos__item__actions">
					<a href="#todo-edit">
						<i class="fas fa-pen"></i>
					</a>
					<a href="#todo-delete">
						<i class="fas fa-trash"></i>
					</a>
				</div>
				<div class="todos__item__content">
					<a href="#todo-done">
						${todo.content}
					</a>
				</div>
			</div>`;

			const noTodosElement = todosElement.querySelector('#no-todos');
			if (noTodosElement) {
				noTodosElement.remove();
			}

			todosElement.innerHTML = todoElement + todosElement.innerHTML;
		}
	}
});

addDynamicEventListener('click', '[href="#todo-edit"]', async (event, element) => {
	
	event.preventDefault();

	const todoItem = findAncestor(element, '[id^="todo-item"]');
	const todoId = todoItem.dataset.id;
	const todoContent = todoItem.querySelector('.todos__item__content');
	const todoContentText = todoContent.innerText;

	const newTodoContentText = prompt('Edit todo', todoContentText);
	if (!newTodoContentText) return;
	
	todoContent.innerText = newTodoContentText;

	const { data, error } = await makeRequest({
		method: 'PATCH',
		action: `/api/todo/${todoId}`,
		body: {
			content: newTodoContentText,
		},
	});

});

addDynamicEventListener('click', '[href="#todo-delete"]', async (event, element) => {
	
	event.preventDefault();

	const todos = document.querySelector('#todos');
	const todoItem = findAncestor(element, '[id^="todo-item"]');
	const todoId = todoItem.dataset.id;

	if (!confirm('Are you sure want to delete this todo?')) {
		return;
	}

	todoItem.remove();

	if (!todos.querySelector('[id^="todo-item"]')) {
		todos.innerHTML = `<span class="meta" id="no-todos">No todos.</span>`;
	}

	const { data, error } = await makeRequest({
		method: 'DELETE',
		action: `/api/todo/${todoId}`,
	});

});

addDynamicEventListener('click', '[href="#todo-done"]', async (event, element) => {
	
	event.preventDefault();

	const todoItem = findAncestor(element, '[id^="todo-item"]');
	const todoId = todoItem.dataset.id;
	const todoIsDone = todoItem.dataset.done;
	const newTodoIsDone = todoIsDone == 'false' ? 'true' : 'false';

	todoItem.dataset.done = newTodoIsDone;

	const { data, error } = await makeRequest({
		method: 'PATCH',
		action: `/api/todo/${todoId}`,
		body: {
			isDone: newTodoIsDone,
		},
	});

});

addDynamicEventListener('click', '[href="#logout"]', async (event, element) => {
	
	event.preventDefault();

	setCookie('authToken', null);
	redirectTo('/');

});