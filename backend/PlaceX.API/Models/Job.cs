
using System.ComponentModel.DataAnnotations;

namespace PlaceX.API.Models
{
    public class Job
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [MaxLength(150)]
        public string? Location { get; set; }

        [MaxLength(50)]
        public string JobType { get; set; } = "Full-Time";

        [MaxLength(500)]
        public string? RequiredSkills { get; set; }

        public decimal? Salary { get; set; }

        public decimal? MinCGPA { get; set; }

        public int RecruiterId { get; set; }

        public User? Recruiter { get; set; }

        public bool IsActive { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<JobApplication> Applications { get; set; }
            = new List<JobApplication>();
    }
}
