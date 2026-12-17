import java.io.*;

public class Brute {
    static int solve(int[] nums) {
        if (nums.length == 0) return 0;
        int best = nums[0];
        for (int i = 0; i < nums.length; i++) {
            int total = 0;
            for (int j = i; j < nums.length; j++) {
                total += nums[j];
                best = Math.max(best, total);
            }
        }
        return best;
    }

    static int[] parse(String line) {
        line = line.trim();
        if (line.isEmpty()) return new int[0];
        String[] parts = line.split(",");
        int[] a = new int[parts.length];
        for (int i = 0; i < parts.length; i++) a[i] = Integer.parseInt(parts[i].trim());
        return a;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(parse(line))).append('\n');
        System.out.print(out);
    }
}
