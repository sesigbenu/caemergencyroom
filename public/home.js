
let selectedHospital = null;

async function saveHospital() {
  await fetch(`/api/saved`, {
    method: 'POST',
    body: JSON.stringify({
      hospital_id: selectedHospital.id,
      hospital_name: selectedHospital.name,
      occ_pct: selectedHospital.occPct,
    }),
    headers: {
      'content-type': 'application/json',
    },
  }).then((result) => result.json());

  await loadSaved();
}

async function loadSaved() {
  await fetch('/api/saved')
    .then((result) => result.json())
    .then((resultJson) => {
      console.log(`Result JSON`, resultJson);
      const table = document.createElement('table');
      table.setAttribute('id', 'savedTable');
      const tableRow = document.createElement('tr');

      const tableHeadingName = document.createElement('th');
      tableHeadingName.innerHTML = 'Hospital';

      const tableHeadingOcc = document.createElement('th');
      tableHeadingOcc.innerHTML = 'Occupancy %';

      tableRow.appendChild(tableHeadingName);
      tableRow.appendChild(tableHeadingOcc);
      table.appendChild(tableRow);

      resultJson.forEach((saved) => {
        const savedRow = document.createElement('tr');
        const savedName = document.createElement('td');
        const savedOcc = document.createElement('td');

        savedName.innerHTML = saved['hospital_name'];
        savedOcc.innerHTML = saved['occ_pct'];

        savedRow.appendChild(savedName);
        savedRow.appendChild(savedOcc);
        table.appendChild(savedRow);
      });

      const preExistingTable = document.getElementById('savedTable');
      if (preExistingTable) {
        preExistingTable.remove();
      }

      document.getElementById('savedList').appendChild(table);
    });
}