// Store shows
let shows = [];
let editIndex = null; // Track which show is being edited

// Helper to format input: lowercase and replace spaces with _
function formatInput(str) {
	return str.trim().toLowerCase().replace(/\s+/g, '_');
}

// Add or edit show in list
document.getElementById('showForm').addEventListener('submit', function(e) {
	e.preventDefault();
	const show = {
		show_data: {
			show_title: formatInput(document.getElementById('show_title').value),
			show_location: formatInput(document.getElementById('show_location').value),
			show_website: formatInput(document.getElementById('show_website').value),
			show_ticket_url: document.getElementById('show_ticket_url').value.trim(),
			sourcetype: document.getElementById('sourcetype').value, // already lowercased from select
			gcs_file_name: document.getElementById('gcs_file_name').value.trim()
		},
		port: parseInt(document.getElementById('port').value, 10)
	};
	if (editIndex !== null) {
		shows[editIndex] = show;
		editIndex = null;
		this.querySelector('button[type="submit"]').textContent = 'Add Show';
	} else {
		shows.push(show);
	}
	updateShowsList();
	this.reset();
});

// Copy JSON to clipboard
document.getElementById('copyJson').addEventListener('click', function() {
	const output = document.getElementById('output');
	output.select();
	output.setSelectionRange(0, 99999); // For mobile
	document.execCommand('copy');
	this.textContent = 'Copied!';
	setTimeout(() => { this.textContent = 'Copy JSON'; }, 1200);
});

function updateShowsList() {
	const list = document.getElementById('showsList');
	list.innerHTML = '';
	shows.forEach((show, idx) => {
		const li = document.createElement('li');
		li.textContent = `${show.show_data.show_title} (${show.show_data.show_location}) - Port: ${show.port}`;
		// Edit button
		const editBtn = document.createElement('button');
		editBtn.textContent = 'Edit';
		editBtn.style.background = '#f0ad4e';
		editBtn.style.marginRight = '6px';
		editBtn.onclick = function() {
			editIndex = idx;
			const s = show.show_data;
			document.getElementById('show_title').value = s.show_title.replace(/_/g, ' ');
			document.getElementById('show_location').value = s.show_location.replace(/_/g, ' ');
			document.getElementById('show_website').value = s.show_website.replace(/_/g, ' ');
			document.getElementById('show_ticket_url').value = s.show_ticket_url;
			document.getElementById('gcs_file_name').value = s.gcs_file_name;
			document.getElementById('sourcetype').value = s.sourcetype;
			document.getElementById('port').value = show.port;
			document.querySelector('#showForm button[type="submit"]').textContent = 'Save Edit';
		};
		li.appendChild(editBtn);
		// Remove button
		const btn = document.createElement('button');
		btn.textContent = 'Remove';
		btn.onclick = function() {
			shows.splice(idx, 1);
			updateShowsList();
		};
		li.appendChild(btn);
		list.appendChild(li);
	});
}

// Edit JSON functionality
let isEditingJson = false;
const outputTextarea = document.getElementById('output');
const editJsonBtn = document.createElement('button');
editJsonBtn.id = 'editJson';
editJsonBtn.type = 'button';
editJsonBtn.textContent = 'Edit JSON';
outputTextarea.parentNode.insertBefore(editJsonBtn, outputTextarea.nextSibling);

editJsonBtn.addEventListener('click', function() {
	if (!isEditingJson) {
		outputTextarea.readOnly = false;
		outputTextarea.focus();
		this.textContent = 'Save JSON';
		isEditingJson = true;
	} else {
		// Save JSON and update shows list
		try {
			const parsed = JSON.parse(outputTextarea.value);
			if (Array.isArray(parsed.shows)) {
				shows = parsed.shows;
				updateShowsList();
				this.textContent = 'Edit JSON';
				isEditingJson = false;
				outputTextarea.readOnly = true;
			} else {
				alert('Invalid JSON: "shows" must be an array.');
			}
		} catch (e) {
			alert('Invalid JSON format!');
		}
	}
});

// Generate JSON
document.getElementById('generateJson').addEventListener('click', function() {
	const source_folder = document.getElementById('source_folder').value.trim();
	const port_start = parseInt(document.getElementById('port_start').value, 10);
	const port_end = parseInt(document.getElementById('port_end').value, 10);
	const output = {
		shows: shows,
		source_folder: source_folder,
		port_range: {
			start: port_start,
			end: port_end
		}
	};
	document.getElementById('output').value = JSON.stringify(output, null, 2);
	outputTextarea.readOnly = true;
	editJsonBtn.textContent = 'Edit JSON';
	isEditingJson = false;
});
