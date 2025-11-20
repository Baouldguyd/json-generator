
// Store shows
let shows = [];

// Helper to format input: lowercase and replace spaces with _
function formatInput(str) {
	return str.trim().toLowerCase().replace(/\s+/g, '_');
}

// Add show to list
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
	shows.push(show);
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
});
