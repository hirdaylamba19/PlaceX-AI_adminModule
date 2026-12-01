
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using PlaceX.API.Data;
using PlaceX.API.Models;
using System.ComponentModel.DataAnnotations;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace PlaceX.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly PasswordHasher<User> _passwordHasher;
        private readonly IConfiguration _configuration;

        public AuthController(
            AppDbContext context,
            IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
            _passwordHasher = new PasswordHasher<User>();
        }

        // REGISTER API
        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterRequest request)
        {
            string email = request.Email.Trim().ToLowerInvariant();
            string role = request.Role.Trim();

            if (role != "Student" && role != "Recruiter")
            {
                return BadRequest(new
                {
                    message = "Invalid role. Select Student or Recruiter."
                });
            }

            bool emailExists = await _context.Users
                .AnyAsync(u => u.Email == email);

            if (emailExists)
            {
                return BadRequest(new
                {
                    message = "Email already registered."
                });
            }

            // STUDENT VALIDATION
            if (role == "Student")
            {
                if (string.IsNullOrWhiteSpace(request.Branch))
                {
                    return BadRequest(new
                    {
                        message = "Branch is required."
                    });
                }

                if (request.CGPA == null ||
                    request.CGPA < 0 || request.CGPA > 10)
                {
                    return BadRequest(new
                    {
                        message = "CGPA must be between 0 and 10."
                    });
                }

                if (request.GraduationYear == null ||
                    request.GraduationYear < 2026 ||
                    request.GraduationYear > 2040)
                {
                    return BadRequest(new
                    {
                        message = "Enter a valid graduation year."
                    });
                }
            }

            // RECRUITER VALIDATION
            if (role == "Recruiter")
            {
                if (string.IsNullOrWhiteSpace(request.CompanyName))
                {
                    return BadRequest(new
                    {
                        message = "Company name is required."
                    });
                }

                if (string.IsNullOrWhiteSpace(request.Designation))
                {
                    return BadRequest(new
                    {
                        message = "Designation is required."
                    });
                }
            }

            // CREATE USER
            var user = new User
            {
                FullName = request.FullName.Trim(),
                Email = email,
                Role = role,

                Branch = role == "Student"
                    ? request.Branch?.Trim()
                    : null,

                CGPA = role == "Student"
                    ? request.CGPA
                    : null,

                GraduationYear = role == "Student"
                    ? request.GraduationYear
                    : null,

                CompanyName = role == "Recruiter"
                    ? request.CompanyName?.Trim()
                    : null,

                Designation = role == "Recruiter"
                    ? request.Designation?.Trim()
                    : null
            };

            user.PasswordHash = _passwordHasher.HashPassword(
                user,
                request.Password
            );

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Registration successful!",
                userId = user.Id,
                name = user.FullName,
                email = user.Email,
                role = user.Role
            });
        }

        // LOGIN API
        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginRequest request)
        {
            string email = request.Email.Trim().ToLowerInvariant();

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Email == email);

            if (user == null)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            var passwordResult = _passwordHasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                request.Password
            );

            if (passwordResult == PasswordVerificationResult.Failed)
            {
                return Unauthorized(new
                {
                    message = "Invalid email or password."
                });
            }

            // JWT TOKEN GENERATION
            var jwtKey = _configuration["Jwt:Key"]
                ?? throw new InvalidOperationException("JWT Key is missing.");

            var jwtIssuer = _configuration["Jwt:Issuer"]
                ?? throw new InvalidOperationException("JWT Issuer is missing.");

            var jwtAudience = _configuration["Jwt:Audience"]
                ?? throw new InvalidOperationException("JWT Audience is missing.");

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtKey)
            );

            var credentials = new SigningCredentials(
                key,
                SecurityAlgorithms.HmacSha256
            );

            var token = new JwtSecurityToken(
                issuer: jwtIssuer,
                audience: jwtAudience,
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: credentials
            );

            string tokenString = new JwtSecurityTokenHandler()
                .WriteToken(token);

            return Ok(new
            {
                message = "Login successful!",
                token = tokenString,
                user = new
                {
                    userId = user.Id,
                    name = user.FullName,
                    email = user.Email,
                    role = user.Role
                }
            });
        }
    }

    // REGISTER REQUEST
    public class RegisterRequest
    {
        [Required]
        [MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MinLength(8)]
        public string Password { get; set; } = string.Empty;

        [Required]
        public string Role { get; set; } = "Student";

        public string? Branch { get; set; }

        [Range(typeof(decimal), "0", "10")]
        public decimal? CGPA { get; set; }

        public int? GraduationYear { get; set; }

        public string? CompanyName { get; set; }

        public string? Designation { get; set; }
    }

    // LOGIN REQUEST
    public class LoginRequest
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MinLength(8)]
        public string Password { get; set; } = string.Empty;
    }
}