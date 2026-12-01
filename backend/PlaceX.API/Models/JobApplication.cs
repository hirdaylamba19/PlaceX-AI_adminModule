
using System.ComponentModel.DataAnnotations;

namespace PlaceX.API.Models
{
    public class JobApplication
    {
        public int Id { get; set; }

        [Required]
        public int JobId { get; set; }

        public Job? Job { get; set; }

        [Required]
        public int StudentId { get; set; }

        public User? Student { get; set; }

        [MaxLength(30)]
        public string Status { get; set; } = "Pending";

        public DateTime AppliedAt { get; set; } = DateTime.UtcNow;
    }
}
