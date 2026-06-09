const express = require('express');
const axios = require('axios');
const router = express.Router();

router.get('/', async (req, res) => {
  const { query, location, remote, page = 1, employment_type } = req.query;
  const apiKey = process.env.JSEARCH_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: 'JSEARCH_API_KEY not set in .env' });
  }

  const searchQuery = location && location !== 'remote'
    ? `${query} in ${location}`
    : query;

  try {
    const response = await axios.get('https://jsearch.p.rapidapi.com/search', {
      params: {
        query: searchQuery,
        page: String(page),
        num_pages: '1',
        date_posted: 'month',
        remote_jobs_only: remote === 'true' ? 'true' : undefined,
        employment_types: employment_type || undefined,
      },
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
      },
    });

    const jobs = (response.data.data || []).map((job) => ({
      job_id: job.job_id,
      title: job.job_title,
      company: job.employer_name,
      location: job.job_city
        ? `${job.job_city}, ${job.job_state || job.job_country}`
        : job.job_country,
      is_remote: job.job_is_remote,
      salary: job.job_salary_currency
        ? `${job.job_salary_currency} ${job.job_min_salary ?? ''}–${job.job_max_salary ?? ''}`
        : null,
      employment_type: job.job_employment_type,
      description: job.job_description?.substring(0, 500) + '...',
      url: job.job_apply_link,
      logo: job.employer_logo,
      posted: job.job_posted_at_datetime_utc,
      source: job.job_publisher,
    }));

    res.json({ jobs, total: response.data.data?.length || 0 });
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({ error: error.response?.data?.message || error.message });
  }
});

module.exports = router;
