
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PlaceX.API.Data;

namespace PlaceX.API.Controllers
{
	[Route("api/[controller]")]
	[ApiController]
	[Authorize(Roles = "Admin")]
	public class AdminController : ControllerBase
	{
		private readonly AppDbContext _context;

		public AdminController(AppDbContext context)
		{
			_context = context;
		}

		// GET: api/Admin/dashboard-stats
		[HttpGet("dashboard-stats")]
		public async Task<IActionResult> GetDashboardStats()
		{
			var totalStudents = await _context.Users.CountAsync(u => u.Role == "Student");
			var totalRecruiters = await _context.Users.CountAsync(u => u.Role == "Recruiter");
			var totalJobs = await _context.Jobs.CountAsync();
			var activeJobs = await _context.Jobs.CountAsync(j => j.IsActive);
			var totalApplications = await _context.JobApplications.CountAsync();
			var pendingApplications = await _context.JobApplications.CountAsync(a => a.Status == "Pending");

			return Ok(new
			{
				totalStudents,
				totalRecruiters,
				totalJobs,
				activeJobs,
				totalApplications,
				pendingApplications
			});
		}

		// GET: api/Admin/students
		[HttpGet("students")]
		public async Task<IActionResult> GetAllStudents()
		{
			var students = await _context.Users
				.Where(u => u.Role == "Student")
				.OrderBy(u => u.FullName)
				.Select(u => new
				{
					u.Id,
					u.FullName,
					u.Email,
					u.Branch,
					u.CGPA,
					u.GraduationYear,
					u.CreatedAt
				})
				.ToListAsync();

			return Ok(students);
		}

		// GET: api/Admin/recruiters
		[HttpGet("recruiters")]
		public async Task<IActionResult> GetAllRecruiters()
		{
			var recruiters = await _context.Users
				.Where(u => u.Role == "Recruiter")
				.OrderBy(u => u.FullName)
				.Select(u => new
				{
					u.Id,
					u.FullName,
					u.Email,
					u.CompanyName,
					u.Designation,
					u.CreatedAt
				})
				.ToListAsync();

			return Ok(recruiters);
		}

		// GET: api/Admin/jobs
		[HttpGet("jobs")]
		public async Task<IActionResult> GetAllJobs()
		{
			var jobs = await _context.Jobs
				.Include(j => j.Recruiter)
				.OrderByDescending(j => j.CreatedAt)
				.Select(j => new
				{
					j.Id,
					j.Title,
					j.Description,
					j.Location,
					j.JobType,
					j.RequiredSkills,
					j.Salary,
					j.MinCGPA,
					j.IsActive,
					j.CreatedAt,
					RecruiterName = j.Recruiter.FullName,
					CompanyName = j.Recruiter.CompanyName
				})
				.ToListAsync();

			return Ok(jobs);
		}

		// GET: api/Admin/applications
		[HttpGet("applications")]
		public async Task<IActionResult> GetAllApplications()
		{
			var applications = await _context.JobApplications
				.Include(a => a.Student)
				.Include(a => a.Job)
					.ThenInclude(j => j.Recruiter)
				.OrderByDescending(a => a.AppliedAt)
				.Select(a => new
				{
					a.Id,
					StudentId = a.StudentId,
					StudentName = a.Student.FullName,
					StudentEmail = a.Student.Email,
					JobId = a.JobId,
					JobTitle = a.Job.Title,
					CompanyName = a.Job.Recruiter.CompanyName,
					a.Status,
					a.AppliedAt
				})
				.ToListAsync();

			return Ok(applications);
		}
	}
}
