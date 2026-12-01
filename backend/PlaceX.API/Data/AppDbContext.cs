
using Microsoft.EntityFrameworkCore;
using PlaceX.API.Models;

namespace PlaceX.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Job> Jobs { get; set; }
        public DbSet<JobApplication> JobApplications { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User configuration
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<User>()
                .Property(u => u.CGPA)
                .HasPrecision(4, 2);

            // Job configuration
            modelBuilder.Entity<Job>()
                .Property(j => j.Salary)
                .HasPrecision(12, 2);

            modelBuilder.Entity<Job>()
                .Property(j => j.MinCGPA)
                .HasPrecision(4, 2);

            // Job -> Recruiter
            modelBuilder.Entity<Job>()
                .HasOne(j => j.Recruiter)
                .WithMany()
                .HasForeignKey(j => j.RecruiterId)
                .OnDelete(DeleteBehavior.Restrict);

            // JobApplication -> Job
            modelBuilder.Entity<JobApplication>()
                .HasOne(a => a.Job)
                .WithMany(j => j.Applications)
                .HasForeignKey(a => a.JobId)
                .OnDelete(DeleteBehavior.Cascade);

            // JobApplication -> Student
            modelBuilder.Entity<JobApplication>()
                .HasOne(a => a.Student)
                .WithMany()
                .HasForeignKey(a => a.StudentId)
                .OnDelete(DeleteBehavior.Restrict);

            // Prevent duplicate applications
            modelBuilder.Entity<JobApplication>()
                .HasIndex(a => new { a.JobId, a.StudentId })
                .IsUnique();
        }
    }
}
